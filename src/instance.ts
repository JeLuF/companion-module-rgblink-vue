import { InstanceBase, InstanceStatus, type SomeCompanionConfigField } from '@companion-module/base'
import { getActions } from './actions/actions.js'
import { CameraModel, cameraModelName } from './camera/model.js'
import { TrackingModeInquiry } from './camera/vue4k.js'
import { modelFromTrackingModeReply } from './detect-model.js'
import { FeedbackId, FeedbackInquiries, getFeedbacks } from './feedbacks/feedbacks.js'
import { InquiryPoller } from './poller.js'
import {
	AutoDetectModel,
	canUpdateConfigWithoutRestarting,
	type RawConfig,
	getConfigFields,
	isValidHost,
	noCameraConfig,
	type VueConfig,
	validateConfig,
} from './config.js'
import { getPresets } from './presets/presets.js'
import { repr } from './utils/repr.js'
import type { Command, CommandParameters, CommandParamValues, NoCommandParameters } from './visca/command.js'
import type { Answer, AnswerParameters, Inquiry } from './visca/inquiry.js'
import { VISCAPort } from './visca/port.js'

/** The id of the variable naming the camera model in use. */
const CameraModelVariableId = 'camera_model'

export class VueInstance extends InstanceBase<RawConfig> {
	/** Configuration dictating the behavior of this instance. */
	#config: VueConfig = noCameraConfig()

	/** Whether debug logging is enabled on this instance or not. */
	get debugLogging(): boolean {
		return this.#config.debugLogging
	}

	/** A port to use to communicate with the represented camera. */
	#visca = new VISCAPort(this)

	/** Polls the camera for the values that feedbacks in use show. */
	#poller = new InquiryPoller<FeedbackId>(this.#visca, FeedbackInquiries, {
		valueChanged: (key: string) => {
			this.checkFeedbacks(key)
		},
		log: (level, message) => {
			this.log(level, message)
		},
	})

	/** The model found by automatic detection, or unknown. */
	#detectedModel: CameraModel = CameraModel.Unknown

	/** Counts detection attempts, so a stale attempt's result is ignored. */
	#detectionAttempt = 0

	/** The model whose actions and presets are currently defined, if any. */
	#definedModel: CameraModel | null = null

	/** The camera model this instance supports right now. */
	get cameraModel(): CameraModel {
		const setting = this.#config.model
		return setting === AutoDetectModel ? this.#detectedModel : setting
	}

	/**
	 * Offer the actions, feedbacks, presets and variable values of the current
	 * camera model, if they aren't offered already.
	 */
	#updateModelDefinitions(): void {
		const model = this.cameraModel
		if (model === this.#definedModel) {
			return
		}

		this.#definedModel = model
		this.setActionDefinitions(getActions(this, model))

		// Feedbacks the new model lacks never get unsubscribed: drop every
		// subscription, then subscribe the placed feedbacks that remain.
		this.#poller.unsubscribeAll()
		this.setFeedbackDefinitions(getFeedbacks(this.#poller, model))
		this.subscribeFeedbacks()
		this.checkFeedbacks(...Object.values(FeedbackId))

		this.setPresetDefinitions(getPresets(model))
		this.setVariableValues({ [CameraModelVariableId]: cameraModelName(model) })
	}

	/**
	 * Detect the camera model by asking for the auto-tracking mode, which only
	 * the Vue 4K knows: the Vue (1080p) answers with a syntax error.  If the
	 * camera doesn't answer at all, the model stays unknown and every action
	 * of either model remains on offer.
	 */
	async #detectModel(): Promise<void> {
		const attempt = ++this.#detectionAttempt

		try {
			await this.#visca.connect()
		} catch {
			return // the port was closed before connecting
		}

		const answer = await this.#visca.sendInquiry(TrackingModeInquiry).catch((e: unknown) => {
			return e instanceof Error ? e : new Error(String(e))
		})
		if (attempt !== this.#detectionAttempt || this.#config.model !== AutoDetectModel) {
			return // superseded by a newer connection or a fixed model setting
		}

		const model = modelFromTrackingModeReply(answer)
		if (model instanceof Error) {
			this.log(
				'warn',
				`Couldn't detect the camera model (${model.message}).  Offering every action of both models; ` +
					'choose the model in the connection settings to narrow them down.',
			)
			return
		}

		this.#detectedModel = model
		this.log('info', `Detected camera model: ${cameraModelName(this.#detectedModel)}`)
		this.#updateModelDefinitions()
	}

	/**
	 * Send the given command to the camera, filling in any parameters from the
	 * specified options.  The options must be compatible with the command's
	 * parameters.
	 *
	 * @param command
	 *    The command to send.
	 * @param paramValues
	 *    A parameter values object compatible with this command's parameters
	 *    and their types.  (This can be omitted if the command lacks
	 *    parameters.)
	 */
	sendCommand<CmdParameters extends CommandParameters>(
		command: Command<CmdParameters>,
		...paramValues: CmdParameters extends NoCommandParameters
			? [CommandParamValues<CmdParameters>?]
			: [CommandParamValues<CmdParameters>]
	): void {
		// `sendCommand` implicitly waits for the connection to be fully
		// established, so it's unnecessary to resolve `this.#visca.connect()`
		// here.
		this.#poller.noteUserActivity()
		this.#visca.sendCommand(command, ...paramValues).then(
			(result: void | Error) => {
				if (typeof result === 'undefined') {
					return
				}

				this.log('error', `Error processing command: ${result.message}`)
			},
			(reason: Error) => {
				// Swallow the error so that execution gracefully unwinds.
				this.log('error', `Unhandled command rejection was suppressed: ${reason}`)
				return
			},
		)
	}

	/**
	 * Send the given inquiry to the camera.
	 *
	 * @param inquiry
	 *    The inquiry to send.
	 * @returns
	 *    A promise that resolves after the response to `inquiry` (which may be
	 *    an error response) has been processed.  If `inquiry`'s response was an
	 *    an error not implicating overall connection stability, the promise
	 *    resolves null.  Otherwise it resolves an object whose properties are
	 *    choices corresponding to the parameters in the response.
	 */
	async sendInquiry<Parameters extends AnswerParameters>(
		inquiry: Inquiry<Parameters>,
	): Promise<Answer<Parameters> | null> {
		// `sendInquiry` implicitly waits for the connection to be fully
		// established, so it's unnecessary to resolve `this.#visca.connect()`
		// here.
		this.#poller.noteUserActivity()
		return this.#visca.sendInquiry(inquiry).then(
			(result: Answer<Parameters> | Error) => {
				if (result instanceof Error) {
					this.log('error', `Error processing inquiry: ${result.message}`)
					return null
				}

				return result
			},
			(reason: Error) => {
				// Swallow the error so that execution gracefully unwinds.
				this.log('error', `Unhandled inquiry rejection was suppressed: ${reason}`)
				return null
			},
		)
	}

	/**
	 * The speed to be passed in the pan/tilt speed parameters of Pan Tilt Drive
	 * VISCA commands.  Ranges between 0x01 (low speed) and 0x18 (high speed).
	 * However, as 0x15-0x18 are valid only for panning, tilt speed is capped at
	 * 0x14.
	 */
	#speed = 0x0c

	panTiltSpeed(): { panSpeed: number; tiltSpeed: number } {
		return {
			panSpeed: this.#speed,
			tiltSpeed: Math.min(this.#speed, 0x14),
		}
	}

	setPanTiltSpeed(speed: number): void {
		if (0x01 <= speed && speed <= 0x18) {
			this.#speed = speed
		} else {
			this.log('debug', `speed ${speed} unexpectedly not in range [0x01, 0x18]`)
			this.#speed = 0x0c
		}
	}

	increasePanTiltSpeed(): void {
		if (this.#speed < 0x18) this.#speed++
	}

	decreasePanTiltSpeed(): void {
		if (this.#speed > 0x01) this.#speed--
	}

	override getConfigFields(): SomeCompanionConfigField[] {
		return getConfigFields()
	}

	override async destroy(): Promise<void> {
		this.log('info', `destroying module: ${this.id}`)
		this.#poller.unsubscribeAll()
		this.#visca.close('Instance is being destroyed', InstanceStatus.Disconnected)
	}

	override async init(config: RawConfig): Promise<void> {
		this.#logConfig(config, 'init()')

		this.setVariableDefinitions([{ variableId: CameraModelVariableId, name: 'Camera model' }])

		return this.configUpdated(config)
	}

	override async configUpdated(config: RawConfig): Promise<void> {
		this.#logConfig(config, 'configUpdated()')

		const oldConfig = this.#config

		validateConfig(config)
		this.#config = config

		const restart = !canUpdateConfigWithoutRestarting(oldConfig, config)
		const detect = config.model === AutoDetectModel && isValidHost(config.host)

		this.#poller.setInterval(config.pollInterval)

		// A new connection may reach another camera: forget the detected model
		// and the polled values.
		if (restart) {
			this.#detectedModel = CameraModel.Unknown
			this.#poller.reset()
		}
		this.#updateModelDefinitions()

		if (!restart) {
			// Switching to automatic detection on a running connection.
			if (detect && oldConfig.model !== AutoDetectModel) {
				void this.#detectModel()
			}
			return
		}

		if (!isValidHost(this.#config.host)) {
			this.#visca.close('no host specified', InstanceStatus.Disconnected)
		} else {
			// Initiate the connection (closing any prior connection), but don't
			// delay to fully establish it as `await this.#visca.connect()`
			// would, because network vagaries might make this take a long time.
			this.#visca.open(this.#config.host, this.#config.port)
			if (detect) {
				void this.#detectModel()
			}
		}
	}

	/**
	 * Write a copy of the given module config information to logs.
	 *
	 * @param config
	 *   The config information to log.
	 * @param desc
	 *   A description of the event occasioning the logging.
	 */
	#logConfig(config: RawConfig, desc = 'logConfig()'): void {
		this.log('info', `RGBlink Vue module configuration on ${desc}: ${repr(config)}`)
	}
}
