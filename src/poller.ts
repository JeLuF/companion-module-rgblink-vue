import type { ValueInquiry } from './camera/value.js'
import { CameraSyntaxError } from './visca/port.js'

/** The default time between two polls of the same value. */
export const DefaultPollIntervalMs = 1000

/** The shortest and longest poll intervals the configuration accepts. */
export const MinPollIntervalMs = 250
export const MaxPollIntervalMs = 60_000

/**
 * How long polling stays quiet after the module sent a message on the user's
 * behalf, so that a burst of button presses is never interleaved with polls.
 */
export const QuietTimeMs = 300

/** How often to check whether a lost connection is back. */
const DisconnectedRetryMs = 1000

/** The parts of a `VISCAPort` the poller uses. */
export interface PollPort {
	/** Whether the connection to the camera is established. */
	readonly connected: boolean

	/** Whether no message sent to the camera is waiting for a reply. */
	readonly idle: boolean

	sendInquiry(inquiry: ValueInquiry): Promise<{ value: number } | Error>
}

/** Where the poller reports. */
export interface PollerHost {
	/** Called when the polled value of `key` changed (or became unknown). */
	valueChanged(key: string): void

	log(level: 'debug' | 'info', message: string): void
}

/** One polled value. */
type Target = {
	readonly inquiry: ValueInquiry

	/** The ids of the feedbacks that use this value. */
	readonly subscribers: Set<string>

	/** The last value the camera reported, if known. */
	value: number | undefined

	/** When this value should be polled next (ms since the epoch). */
	dueAt: number

	/** Whether the camera rejected the inquiry with a syntax error. */
	unsupported: boolean
}

/**
 * Polls camera values on behalf of feedbacks.
 *
 * - Only values that a feedback subscribed to are polled: with no
 *   subscriptions, no timer runs and nothing is sent.
 * - One inquiry is in flight at a time, and only while the port is idle (no
 *   message waiting for a reply or Completion) and the user hasn't sent
 *   anything for `QuietTimeMs`.  A poll that isn't possible is postponed,
 *   never queued.
 * - Polls are sent straight to the port, so failures don't show up as errors
 *   in the log.  An inquiry the camera rejects with a syntax error isn't
 *   polled again until `reset()` (i.e. until the module reconnects).
 */
export class InquiryPoller<Key extends string> {
	readonly #port: PollPort
	readonly #inquiries: Readonly<Record<Key, ValueInquiry>>
	readonly #host: PollerHost
	#intervalMs: number

	readonly #targets = new Map<Key, Target>()

	#timer: ReturnType<typeof setTimeout> | null = null
	#timerDueAt = Infinity

	/** Whether a polling run is in progress. */
	#polling = false

	/** When the module last sent a message on the user's behalf. */
	#lastActivity = -Infinity

	constructor(
		port: PollPort,
		inquiries: Readonly<Record<Key, ValueInquiry>>,
		host: PollerHost,
		intervalMs = DefaultPollIntervalMs,
	) {
		this.#port = port
		this.#inquiries = inquiries
		this.#host = host
		this.#intervalMs = intervalMs
	}

	/** The last value the camera reported for `key`, if known. */
	value(key: Key): number | undefined {
		return this.#targets.get(key)?.value
	}

	/** The keys currently being polled. */
	get polledKeys(): Key[] {
		return [...this.#targets.entries()].filter(([, t]) => !t.unsupported).map(([key]) => key)
	}

	/** Start polling `key` (if not already) on behalf of `subscriber`. */
	subscribe(subscriber: string, key: Key): void {
		let target = this.#targets.get(key)
		if (target === undefined) {
			target = {
				inquiry: this.#inquiries[key],
				subscribers: new Set(),
				value: undefined,
				dueAt: 0,
				unsupported: false,
			}
			this.#targets.set(key, target)
			this.#schedule(0)
		}
		target.subscribers.add(subscriber)
	}

	/** Stop polling `key` on behalf of `subscriber`. */
	unsubscribe(subscriber: string, key: Key): void {
		const target = this.#targets.get(key)
		if (target === undefined) {
			return
		}
		target.subscribers.delete(subscriber)
		if (target.subscribers.size === 0) {
			this.#targets.delete(key)
			if (this.#targets.size === 0) {
				this.#cancelTimer()
			}
		}
	}

	/** Drop every subscription and stop polling. */
	unsubscribeAll(): void {
		this.#targets.clear()
		this.#cancelTimer()
	}

	/** Change the time between two polls of the same value. */
	setInterval(intervalMs: number): void {
		if (intervalMs === this.#intervalMs) {
			return
		}
		const delta = intervalMs - this.#intervalMs
		this.#intervalMs = intervalMs
		for (const target of this.#targets.values()) {
			target.dueAt += delta
		}
		this.#cancelTimer()
		this.#scheduleNext()
	}

	/**
	 * Note that the module just sent a message on the user's behalf: postpone
	 * polling for `QuietTimeMs`, then refresh every value, because the message
	 * may have changed one.
	 */
	noteUserActivity(): void {
		this.#lastActivity = Date.now()
		if (this.#targets.size === 0) {
			return
		}
		for (const target of this.#targets.values()) {
			target.dueAt = 0
		}
		this.#schedule(QuietTimeMs)
	}

	/**
	 * Forget every value and retry inquiries the camera rejected, e.g. because
	 * the module connects to a (possibly different) camera.
	 */
	reset(): void {
		for (const [key, target] of this.#targets) {
			target.unsupported = false
			target.dueAt = 0
			this.#setValue(key, target, undefined)
		}
		if (this.#targets.size > 0) {
			this.#schedule(0)
		}
	}

	/** Stop all timers (the subscriptions are kept). */
	stop(): void {
		this.#cancelTimer()
	}

	#setValue(key: Key, target: Target, value: number | undefined): void {
		if (target.value !== value) {
			target.value = value
			this.#host.valueChanged(key)
		}
	}

	#cancelTimer(): void {
		if (this.#timer !== null) {
			clearTimeout(this.#timer)
			this.#timer = null
			this.#timerDueAt = Infinity
		}
	}

	/** Make sure a polling run starts within `delayMs`. */
	#schedule(delayMs: number): void {
		const dueAt = Date.now() + delayMs
		if (this.#timer !== null && this.#timerDueAt <= dueAt) {
			return
		}
		this.#cancelTimer()
		this.#timerDueAt = dueAt
		this.#timer = setTimeout(() => {
			this.#timer = null
			this.#timerDueAt = Infinity
			void this.#run()
		}, delayMs)
		// Polling alone mustn't keep the process alive.
		this.#timer.unref?.()
	}

	/** Schedule a run for when the next value is due, if any. */
	#scheduleNext(): void {
		let next = Infinity
		for (const target of this.#targets.values()) {
			if (!target.unsupported) {
				next = Math.min(next, target.dueAt)
			}
		}
		if (next !== Infinity) {
			this.#schedule(Math.max(0, next - Date.now()))
		}
	}

	/** The supported value that is due soonest, if one is due now. */
	#nextDue(now: number): [Key, Target] | null {
		let best: [Key, Target] | null = null
		for (const entry of this.#targets) {
			const target = entry[1]
			if (!target.unsupported && target.dueAt <= now && (best === null || target.dueAt < best[1].dueAt)) {
				best = entry
			}
		}
		return best
	}

	/** Poll every due value, one after another, while polling is allowed. */
	async #run(): Promise<void> {
		if (this.#polling) {
			return // the running run reschedules when it ends
		}
		this.#polling = true
		try {
			for (;;) {
				const now = Date.now()
				const due = this.#nextDue(now)
				if (due === null) {
					break
				}

				if (!this.#port.connected) {
					// Values of a camera we can't reach are unknown.
					for (const [key, target] of this.#targets) {
						this.#setValue(key, target, undefined)
					}
					this.#schedule(Math.min(this.#intervalMs, DisconnectedRetryMs))
					return
				}

				const quietFor = this.#lastActivity + QuietTimeMs - now
				if (quietFor > 0) {
					this.#schedule(quietFor)
					return
				}
				if (!this.#port.idle) {
					this.#schedule(QuietTimeMs)
					return
				}

				await this.#poll(...due)
			}
			this.#scheduleNext()
		} finally {
			this.#polling = false
		}
	}

	async #poll(key: Key, target: Target): Promise<void> {
		const result = await this.#port.sendInquiry(target.inquiry).catch((e: unknown) => {
			return e instanceof Error ? e : new Error(String(e))
		})

		if (this.#targets.get(key) !== target) {
			return // unsubscribed meanwhile
		}

		target.dueAt = Date.now() + this.#intervalMs
		if (result instanceof CameraSyntaxError) {
			target.unsupported = true
			this.#host.log('info', `The camera doesn't support polling ${key}: its feedbacks stay off.`)
			this.#setValue(key, target, undefined)
		} else if (result instanceof Error) {
			this.#host.log('debug', `Polling ${key} failed: ${result.message}`)
			this.#setValue(key, target, undefined)
		} else {
			this.#setValue(key, target, result.value)
		}
	}
}
