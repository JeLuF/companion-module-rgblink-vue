import type { ActionDefinitions, VueActionId } from './actionid.js'
import { customCommandActions } from './custom-command.js'
import { exposureActions } from './exposure.js'
import { focusActions } from './focus.js'
import { imageActions } from './image.js'
import type { VueInstance } from '../instance.js'
import { osdActions } from './osd.js'
import { panTiltActions } from './pan-tilt.js'
import { powerActions } from './power.js'
import { presetActions } from './presets.js'
import { systemActions } from './system.js'
import { whiteBalanceActions } from './white-balance.js'
import { zoomActions } from './zoom.js'

export function getActions(instance: VueInstance): ActionDefinitions<VueActionId> {
	return {
		...customCommandActions(instance),
		...exposureActions(instance),
		...focusActions(instance),
		...imageActions(instance),
		...osdActions(instance),
		...panTiltActions(instance),
		...powerActions(instance),
		...presetActions(instance),
		...systemActions(instance),
		...whiteBalanceActions(instance),
		...zoomActions(instance),
	}
}
