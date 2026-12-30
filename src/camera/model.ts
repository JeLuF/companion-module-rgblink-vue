/**
 * The camera models this module distinguishes.  `unknown` means the model
 * hasn't been determined (yet): the module then offers the union of both
 * models' features.
 */
export const CameraModel = {
	Unknown: 'unknown',
	Vue: 'vue',
	Vue4K: 'vue4k',
} as const

export type CameraModel = (typeof CameraModel)[keyof typeof CameraModel]

/** A human-readable name for a camera model. */
export function cameraModelName(model: CameraModel): string {
	switch (model) {
		case CameraModel.Vue:
			return 'Vue (1080p)'
		case CameraModel.Vue4K:
			return 'Vue 4K'
		case CameraModel.Unknown:
			return 'unknown'
	}
}

/** Whether a model (possibly) has Vue 4K-only features. */
export function has4KFeatures(model: CameraModel): boolean {
	return model !== CameraModel.Vue
}

/** Whether a model (possibly) has Vue (1080p)-only features. */
export function has1080pFeatures(model: CameraModel): boolean {
	return model !== CameraModel.Vue4K
}
