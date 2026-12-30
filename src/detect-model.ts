import { CameraModel } from './camera/model.js'
import { CameraSyntaxError } from './visca/port.js'

/**
 * Work out the camera model from the camera's reply to the tracking-mode
 * inquiry (`81 09 01 32 FF`).  Only the Vue 4K knows that inquiry; the
 * Vue (1080p) rejects it with a syntax error.
 *
 * @returns
 *    The model, or the error if the reply doesn't tell (for example, the
 *    camera didn't reply at all).
 */
export function modelFromTrackingModeReply(reply: unknown): CameraModel | Error {
	if (reply instanceof CameraSyntaxError) {
		return CameraModel.Vue
	}
	if (reply instanceof Error) {
		return reply
	}
	return CameraModel.Vue4K
}
