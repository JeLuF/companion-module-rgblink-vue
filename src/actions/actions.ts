import { CameraModel, has4KFeatures } from '../camera/model.js'
import type { VueInstance } from '../instance.js'
import type { ActionDefinitions, VueActionId } from './actionid.js'
import { customCommandActions } from './custom-command.js'
import { exposureActions } from './exposure.js'
import { focusActions } from './focus.js'
import { imageActions } from './image.js'
import { osdActions } from './osd.js'
import { panTiltActions } from './pan-tilt.js'
import { powerActions } from './power.js'
import { presetActions } from './presets.js'
import { systemActions } from './system.js'
import { vue4kActions } from './vue4k.js'
import { whiteBalanceActions } from './white-balance.js'
import { zoomActions } from './zoom.js'

/**
 * The actions offered for a camera model.  Actions a model lacks are left out
 * (`undefined`); for an unknown model, every action of either model is
 * offered.
 */
export function getActions(instance: VueInstance, model: CameraModel): Partial<ActionDefinitions<VueActionId>> {
	return {
		...customCommandActions(instance),
		...exposureActions(instance),
		...focusActions(instance),
		...imageActions(instance, model),
		...osdActions(instance),
		...panTiltActions(instance),
		...powerActions(instance),
		...presetActions(instance),
		...systemActions(instance, model),
		...whiteBalanceActions(instance, model),
		...zoomActions(instance),
		...(has4KFeatures(model) ? vue4kActions(instance) : {}),
	}
}

/** Every action of either camera model (as offered while the model is unknown). */
export function getAllActions(instance: VueInstance): ActionDefinitions<VueActionId> {
	// An unknown model is offered every action; the tests check that none is
	// missing.
	return getActions(instance, CameraModel.Unknown) as ActionDefinitions<VueActionId>
}
