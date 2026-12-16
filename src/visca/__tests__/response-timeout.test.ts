import { InstanceStatus } from '@companion-module/base'
import { describe, test } from 'vitest'
import { ExposureModeInquiry } from '../../camera/exposure.js'
import { FocusFarStandard, FocusNearStandard } from '../../camera/focus.js'
import {
	ACKCompletion,
	ExposureModeInquiryBytes,
	FocusFarStandardBytes,
	FocusNearStandardBytes,
} from './camera-interactions/bytes.js'
import {
	CameraExpectIncomingBytes,
	CameraReplyBytes,
	CommandFailed,
	CommandSucceeded,
	InquiryFailed,
	SendCommand,
	SendInquiry,
} from './camera-interactions/interactions.js'
import { RunCameraInteractionTest } from './camera-interactions/run-test.js'

const NoReply = /didn't reply to .* within 0\.1 s/

describe('camera ignores a message', () => {
	// Real-world: the RGBlink Vue silently ignores some messages.  Without a
	// timeout, every later reply was attributed to the message before it.
	test('ignored command is dropped, and the next reply goes to the right command', async () => {
		return RunCameraInteractionTest(
			[
				SendCommand(FocusNearStandard, 'ignored'),
				CameraExpectIncomingBytes(FocusNearStandardBytes), // ignored: no reply
				CommandFailed(NoReply, 'ignored'),
				SendCommand(FocusFarStandard, 'answered'),
				CameraExpectIncomingBytes(FocusFarStandardBytes),
				CameraReplyBytes(ACKCompletion(1)), // answered
				CommandSucceeded('answered'),
			],
			InstanceStatus.Ok,
			100,
		)
	})

	test('ignored inquiry is dropped', async () => {
		return RunCameraInteractionTest(
			[
				SendInquiry(ExposureModeInquiry, 'ignored'),
				CameraExpectIncomingBytes(ExposureModeInquiryBytes), // ignored: no reply
				InquiryFailed(NoReply, 'ignored'),
				SendCommand(FocusFarStandard, 'answered'),
				CameraExpectIncomingBytes(FocusFarStandardBytes),
				CameraReplyBytes(ACKCompletion(2)), // answered
				CommandSucceeded('answered'),
			],
			InstanceStatus.Ok,
			100,
		)
	})

	test('a command waiting for Completion is not timed out', async () => {
		return RunCameraInteractionTest(
			[
				SendCommand(FocusNearStandard, 'slow'),
				CameraExpectIncomingBytes(FocusNearStandardBytes),
				CameraReplyBytes([0x90, 0x41, 0xff]), // ACK only
				SendCommand(FocusFarStandard, 'later'),
				CameraExpectIncomingBytes(FocusFarStandardBytes),
				CameraReplyBytes(ACKCompletion(2)), // later
				CommandSucceeded('later'),
				CameraReplyBytes([0x90, 0x51, 0xff]), // slow: Completion
				CommandSucceeded('slow'),
			],
			InstanceStatus.Ok,
			100,
		)
	})
})
