import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import type { ValueInquiry } from './camera/value.js'
import { valueInquiry } from './camera/value.js'
import { InquiryPoller, type PollerHost, type PollPort, QuietTimeMs } from './poller.js'
import { CameraSyntaxError } from './visca/port.js'

const InquiryA = valueInquiry([0x81, 0x09, 0x04, 0x38, 0xff], [0x90, 0x50, 0x00, 0xff], [5])
const InquiryB = valueInquiry([0x81, 0x09, 0x04, 0x39, 0xff], [0x90, 0x50, 0x00, 0xff], [5])
const Inquiries = { a: InquiryA, b: InquiryB }

type Reply = { value: number } | Error

/** A port whose replies the test controls. */
class FakePort implements PollPort {
	connected = true
	idle = true

	/** The inquiries sent, in order. */
	readonly sent: ValueInquiry[] = []

	/** Replies by inquiry; a function reply is computed per call. */
	replies = new Map<ValueInquiry, Reply | (() => Promise<Reply>)>([
		[InquiryA, { value: 2 }],
		[InquiryB, { value: 0 }],
	])

	async sendInquiry(inquiry: ValueInquiry): Promise<Reply> {
		this.sent.push(inquiry)
		const reply = this.replies.get(inquiry)
		if (reply === undefined) return new Error('no reply')
		return typeof reply === 'function' ? reply() : reply
	}

	count(inquiry: ValueInquiry): number {
		return this.sent.filter((i) => i === inquiry).length
	}
}

class FakeHost implements PollerHost {
	readonly changed: string[] = []
	readonly logs: string[] = []
	valueChanged(key: string): void {
		this.changed.push(key)
	}
	log(level: string, message: string): void {
		this.logs.push(`${level}: ${message}`)
	}
}

const Interval = 1000

let port: FakePort
let host: FakeHost
let poller: InquiryPoller<'a' | 'b'>

beforeEach(() => {
	vi.useFakeTimers()
	port = new FakePort()
	host = new FakeHost()
	poller = new InquiryPoller(port, Inquiries, host, Interval)
})

afterEach(() => {
	poller.stop()
	vi.useRealTimers()
})

describe('subscriptions', () => {
	test('no feedbacks, no polling', async () => {
		await vi.advanceTimersByTimeAsync(10 * Interval)
		expect(port.sent).toEqual([])
		expect(vi.getTimerCount()).toBe(0)
	})

	test('a subscribed value is polled at once, then every interval', async () => {
		poller.subscribe('fb1', 'a')
		await vi.advanceTimersByTimeAsync(0)
		expect(port.sent).toEqual([InquiryA])
		expect(poller.value('a')).toBe(2)
		expect(host.changed).toEqual(['a'])

		await vi.advanceTimersByTimeAsync(Interval)
		expect(port.count(InquiryA)).toBe(2)
		await vi.advanceTimersByTimeAsync(3 * Interval)
		expect(port.count(InquiryA)).toBe(5)
		expect(port.count(InquiryB)).toBe(0) // not subscribed
		expect(host.changed).toEqual(['a']) // unchanged values aren't reported again
	})

	test('a change of value is reported', async () => {
		poller.subscribe('fb1', 'a')
		await vi.advanceTimersByTimeAsync(0)
		port.replies.set(InquiryA, { value: 3 })
		await vi.advanceTimersByTimeAsync(Interval)
		expect(poller.value('a')).toBe(3)
		expect(host.changed).toEqual(['a', 'a'])
	})

	test('several feedbacks share one poll; the last unsubscribe stops polling', async () => {
		poller.subscribe('fb1', 'a')
		poller.subscribe('fb2', 'a')
		await vi.advanceTimersByTimeAsync(Interval)
		expect(port.count(InquiryA)).toBe(2)

		poller.unsubscribe('fb1', 'a')
		await vi.advanceTimersByTimeAsync(Interval)
		expect(port.count(InquiryA)).toBe(3)

		poller.unsubscribe('fb2', 'a')
		expect(vi.getTimerCount()).toBe(0)
		await vi.advanceTimersByTimeAsync(5 * Interval)
		expect(port.count(InquiryA)).toBe(3)
		expect(poller.value('a')).toBeUndefined()
	})

	test('unsubscribeAll stops polling', async () => {
		poller.subscribe('fb1', 'a')
		poller.subscribe('fb2', 'b')
		await vi.advanceTimersByTimeAsync(0)
		expect(port.sent.length).toBe(2)
		poller.unsubscribeAll()
		expect(vi.getTimerCount()).toBe(0)
		await vi.advanceTimersByTimeAsync(5 * Interval)
		expect(port.sent.length).toBe(2)
	})
})

describe('no interference', () => {
	test('nothing is sent while the port is busy', async () => {
		port.idle = false
		poller.subscribe('fb1', 'a')
		await vi.advanceTimersByTimeAsync(5 * Interval)
		expect(port.sent).toEqual([])

		port.idle = true
		await vi.advanceTimersByTimeAsync(QuietTimeMs)
		expect(port.sent).toEqual([InquiryA])
	})

	test('polling stays quiet after user activity, then refreshes', async () => {
		poller.subscribe('fb1', 'a')
		await vi.advanceTimersByTimeAsync(0)
		expect(port.count(InquiryA)).toBe(1)

		await vi.advanceTimersByTimeAsync(Interval - 100)
		poller.noteUserActivity()
		await vi.advanceTimersByTimeAsync(QuietTimeMs - 1)
		expect(port.count(InquiryA)).toBe(1) // the due poll waits for the quiet time

		await vi.advanceTimersByTimeAsync(1)
		expect(port.count(InquiryA)).toBe(2)
	})

	test('continued user activity keeps postponing polls', async () => {
		poller.subscribe('fb1', 'a')
		await vi.advanceTimersByTimeAsync(0)
		for (let i = 0; i < 20; i++) {
			poller.noteUserActivity()
			await vi.advanceTimersByTimeAsync(QuietTimeMs / 2)
		}
		expect(port.count(InquiryA)).toBe(1)
	})

	test('only one inquiry is in flight at a time', async () => {
		let inFlight = 0
		let maxInFlight = 0
		const slow = (value: number) => async () => {
			inFlight++
			maxInFlight = Math.max(maxInFlight, inFlight)
			await new Promise((resolve) => setTimeout(resolve, 3 * Interval))
			inFlight--
			return { value }
		}
		port.replies.set(InquiryA, slow(2))
		port.replies.set(InquiryB, slow(0))
		poller.subscribe('fb1', 'a')
		poller.subscribe('fb2', 'b')
		await vi.advanceTimersByTimeAsync(20 * Interval)
		expect(maxInFlight).toBe(1)
		expect(port.sent.length).toBeGreaterThan(2)
	})

	test('values of an unreachable camera are unknown, and nothing is sent', async () => {
		poller.subscribe('fb1', 'a')
		await vi.advanceTimersByTimeAsync(0)
		expect(poller.value('a')).toBe(2)

		port.connected = false
		port.idle = false
		await vi.advanceTimersByTimeAsync(Interval)
		expect(poller.value('a')).toBeUndefined()
		await vi.advanceTimersByTimeAsync(5 * Interval)
		expect(port.count(InquiryA)).toBe(1)

		port.connected = true
		port.idle = true
		await vi.advanceTimersByTimeAsync(Interval)
		expect(poller.value('a')).toBe(2)
	})
})

describe('errors', () => {
	test('an inquiry rejected with a syntax error is no longer polled, until reset', async () => {
		port.replies.set(InquiryA, new CameraSyntaxError('syntax error'))
		poller.subscribe('fb1', 'a')
		poller.subscribe('fb2', 'b')
		await vi.advanceTimersByTimeAsync(5 * Interval)
		expect(port.count(InquiryA)).toBe(1)
		expect(port.count(InquiryB)).toBeGreaterThan(1)
		expect(poller.polledKeys).toEqual(['b'])
		expect(host.logs.filter((l) => l.startsWith('info:')).length).toBe(1)

		port.replies.set(InquiryA, { value: 4 })
		poller.reset()
		await vi.advanceTimersByTimeAsync(0)
		expect(port.count(InquiryA)).toBe(2)
		expect(poller.value('a')).toBe(4)
	})

	test('other errors leave the value unknown and polling goes on, logged only at debug level', async () => {
		poller.subscribe('fb1', 'a')
		await vi.advanceTimersByTimeAsync(0)
		port.replies.set(InquiryA, new Error('timeout'))
		await vi.advanceTimersByTimeAsync(Interval)
		expect(poller.value('a')).toBeUndefined()
		port.replies.set(InquiryA, { value: 3 })
		await vi.advanceTimersByTimeAsync(Interval)
		expect(poller.value('a')).toBe(3)
		expect(host.logs.every((l) => l.startsWith('debug:'))).toBe(true)
	})

	test('a rejected inquiry promise is handled', async () => {
		port.replies.set(InquiryA, async () => Promise.reject(new Error('port closed')))
		poller.subscribe('fb1', 'a')
		await vi.advanceTimersByTimeAsync(2 * Interval)
		expect(poller.value('a')).toBeUndefined()
		expect(port.count(InquiryA)).toBe(3)
	})
})

describe('interval', () => {
	test('the interval can change while polling', async () => {
		poller.subscribe('fb1', 'a')
		await vi.advanceTimersByTimeAsync(0)
		poller.setInterval(5000)
		await vi.advanceTimersByTimeAsync(4999)
		expect(port.count(InquiryA)).toBe(1)
		await vi.advanceTimersByTimeAsync(1)
		expect(port.count(InquiryA)).toBe(2)

		poller.setInterval(250)
		await vi.advanceTimersByTimeAsync(1000)
		expect(port.count(InquiryA)).toBe(6)
	})
})
