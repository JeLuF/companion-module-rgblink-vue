import type { CompanionPresetDefinitions } from '@companion-module/base'
import { ValueOptionId } from '../actions/generic.js'
import { WhiteBalanceActionId, WhiteBalanceModeChoices } from '../actions/white-balance.js'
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

export function whiteBalancePresets(): CompanionPresetDefinitions {
	return {
		...Object.fromEntries(
			WhiteBalanceModeChoices.map(([value, label]) => [
				`white_balance_${value}_preset`,
				button({ category: Category, name: `White Balance Mode: ${label}`, text: `WB MODE\\n${label.toUpperCase()}` }, [
					act(WhiteBalanceActionId.SelectWhiteBalance, { [ValueOptionId]: value }),
				]),
			]),
		),

		white_balance_one_push_trigger_preset: button(
			{ category: Category, name: 'White Balance One Push Trigger', text: 'WB TRIGGER\\nONE PUSH' },
			[act(WhiteBalanceActionId.WhiteBalanceOnePushTrigger)],
		),

		...gainPresets('Red'),
		...gainPresets('Blue'),
	}
}
