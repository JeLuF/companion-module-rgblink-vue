import { InstanceStatus } from '@companion-module/base'
import { describe, test } from 'vitest'
import { TrackingModeInquiry } from '../../camera/vue4k.js'
import {
	CameraExpectIncomingBytes,
	CameraReplyBytes,
	InquiryFailed,
	SendInquiry,
} from './camera-interactions/interactions.js'
import { RunCameraInteractionTest } from './camera-interactions/run-test.js'

describe('model detection inquiry on a Vue (1080p)', () => {
	// Real-world: the Vue (1080p) answers 81 09 01 32 FF with 90 60 02 FF.
	test('syntax error fails the inquiry but keeps the connection', async () => {
		return RunCameraInteractionTest(
			[
				SendInquiry(TrackingModeInquiry, 'detect'),
				CameraExpectIncomingBytes([0x81, 0x09, 0x01, 0x32, 0xff]),
				CameraReplyBytes([0x90, 0x60, 0x02, 0xff]),
				InquiryFailed(/syntax error in the message \[81 09 01 32 FF\]/, 'detect'),
			],
			InstanceStatus.Ok,
		)
	})
})
