import type { CompanionPresetDefinitions } from '@companion-module/base'
import { ValueOptionId } from '../actions/generic.js'
import { whiteBalanceModeChoices } from '../actions/model-choices.js'
import { WhiteBalanceActionId } from '../actions/white-balance.js'
import { CameraModel } from '../camera/model.js'
import { FeedbackId } from '../feedbacks/feedbacks.js'
import { act, button } from './builders.js'

const Category = 'White balance'

/** The default value of the "set gain" presets (mid-scale; adjust as needed). */
const GainPresetValue = 0x80

function gainPresets(color: 'Red' | 'Blue'): CompanionPresetDefinitions {
	const short = color === 'Red' ? 'R' : 'B'
	const ids =
		color === 'Red'
			? {
					reset: WhiteBalanceActionId.RedGainReset,
					up: WhiteBalanceActionId.RedGainUp,
					down: WhiteBalanceActionId.RedGainDown,
					set: WhiteBalanceActionId.RedGainSet,
				}
			: {
					reset: WhiteBalanceActionId.BlueGainReset,
					up: WhiteBalanceActionId.BlueGainUp,
					down: WhiteBalanceActionId.BlueGainDown,
					set: WhiteBalanceActionId.BlueGainSet,
				}
	const key = color.toLowerCase()

	return {
		[`${key}_gain_up_preset`]: button({ category: Category, name: `${color} Gain Up`, text: `${short} GAIN\\nUP` }, [
			act(ids.up),
		]),
		[`${key}_gain_down_preset`]: button(
			{ category: Category, name: `${color} Gain Down`, text: `${short} GAIN\\nDOWN` },
			[act(ids.down)],
		),
		[`${key}_gain_reset_preset`]: button(
			{ category: Category, name: `${color} Gain Reset`, text: `${short} GAIN\\nRESET` },
			[act(ids.reset)],
		),
		[`${key}_gain_set_preset`]: button(
			{ category: Category, name: `Set ${color} Gain`, text: `${short} GAIN\\nSET ${GainPresetValue}` },
			[act(ids.set, { [ValueOptionId]: GainPresetValue })],
		),
	}
}

/**
 * The colour temperatures that get a preset button.  The Vue (1080p) has only
 * four; of the Vue 4K's 48, the common studio and daylight ones get buttons.
 */
const PresetKelvins4K = new Set([2700, 3000, 3200, 4000, 4500, 5000, 5600, 6000, 6500])

/** Colour temperatures the Vue (1080p) has too. */
const VueKelvins = new Set(['3000K', '4000K', '5000K', '6500K'])

export function whiteBalancePresets(model: CameraModel): CompanionPresetDefinitions {
	const modes = whiteBalanceModeChoices(model).filter(([, label]) => {
		const kelvin = /^(\d+)K$/.exec(label)
		return kelvin === null || model === CameraModel.Vue || PresetKelvins4K.has(Number(kelvin[1]))
	})

	return {
		...Object.fromEntries(
			modes.map(([value, label]) => {
				// While the model is unknown, mark the buttons only the 4K supports.
				const only4K = model === CameraModel.Unknown && label.endsWith('K') && !VueKelvins.has(label)
				return [
					`white_balance_${value}_preset`,
					button(
						{
							category: Category,
							name: `White Balance Mode: ${label}${only4K ? ' (Vue 4K)' : ''}`,
							text: `WB MODE\\n${label.toUpperCase()}`,
							feedback: { id: FeedbackId.WhiteBalanceMode, value },
						},
						[act(WhiteBalanceActionId.SelectWhiteBalance, { [ValueOptionId]: value })],
					),
				]
			}),
		),

		white_balance_one_push_trigger_preset: button(
			{ category: Category, name: 'White Balance One Push Trigger', text: 'WB TRIGGER\\nONE PUSH' },
			[act(WhiteBalanceActionId.WhiteBalanceOnePushTrigger)],
		),

		...gainPresets('Red'),
		...gainPresets('Blue'),
	}
}
