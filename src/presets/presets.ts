import type { CompanionPresetDefinitions } from '@companion-module/base'
import { cameraPresets } from './camera-presets.js'
import { exposurePresets } from './exposure.js'
import { imagePresets } from './image.js'
import { imageSystemPresets } from './image-system.js'
import { lensPresets } from './lens.js'
import { osdPresets } from './osd.js'
import { panTiltPresets } from './pan-tilt.js'
import { whiteBalancePresets } from './white-balance.js'

export function getPresets(): CompanionPresetDefinitions {
	return {
		...panTiltPresets(),
		...lensPresets(),
		...exposurePresets(),
		...whiteBalancePresets(),
		...imagePresets(),
		...imageSystemPresets(),
		...osdPresets(),
		...cameraPresets(),
	}
}
