import type { ActionDefinitions } from './actionid.js'
import type { VueInstance } from '../instance.js'
import { CameraStandby } from '../camera/power.js'
import { commandAction } from './generic.js'

export const PowerActionId = {
	PowerStandby: 'powerStandby',
} as const

export type PowerActionId = (typeof PowerActionId)[keyof typeof PowerActionId]

export function powerActions(instance: VueInstance): ActionDefinitions<PowerActionId> {
	return {
		// There's deliberately no "power on" action: in standby the RGBlink Vue
		// drops its Ethernet connection, so a power-on command sent over the
		// network can never reach it.
		[PowerActionId.PowerStandby]: commandAction(
			instance,
			'Power Standby',
			CameraStandby,
			'Puts the camera in standby. The camera then drops off the network: wake it with the IR remote or a power cycle.',
		),
	}
}
