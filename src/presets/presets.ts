import type { CompanionPresetDefinitions } from '@companion-module/base'
import { type CameraModel, has4KFeatures } from '../camera/model.js'
import { cameraPresets } from './camera-presets.js'
import { exposurePresets } from './exposure.js'
import { imagePresets } from './image.js'
import { imageSystemPresets } from './image-system.js'
import { lensPresets } from './lens.js'
import { applyLooks } from './looks.js'
import { osdPresets } from './osd.js'
import { panTiltPresets } from './pan-tilt.js'
import { vue4kPresets } from './vue4k.js'
import { whiteBalancePresets } from './white-balance.js'

/** The button presets for a camera model (all of them while it's unknown). */
export function getPresets(model: CameraModel): CompanionPresetDefinitions {
	const presets: CompanionPresetDefinitions = {
		...panTiltPresets(),
		...lensPresets(),
		...exposurePresets(),
		...whiteBalancePresets(model),
		...imagePresets(model),
		...imageSystemPresets(model),
		...osdPresets(),
		...cameraPresets(),
		...(has4KFeatures(model) ? vue4kPresets() : {}),
	}
	return applyLooks(presets, model)
}
