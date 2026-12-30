import { describe, expect, test } from 'vitest'
import { canUpdateConfigWithoutRestarting, noCameraConfig, type RawConfig, validateConfig } from './config.js'
import { DefaultPollIntervalMs, MaxPollIntervalMs, MinPollIntervalMs } from './poller.js'

function pollInterval(value: RawConfig[string]): number {
	const config: RawConfig = { host: '192.168.0.10', port: '1259', pollInterval: value }
	validateConfig(config)
	return config.pollInterval
}

describe('poll interval', () => {
	test('valid values are kept', () => {
		expect(pollInterval(500)).toBe(500)
		expect(pollInterval('2000')).toBe(2000)
	})

	test('missing or invalid values use the default', () => {
		expect(pollInterval(undefined)).toBe(DefaultPollIntervalMs)
		expect(pollInterval('')).toBe(DefaultPollIntervalMs)
		expect(pollInterval('fast')).toBe(DefaultPollIntervalMs)
	})

	test('values are clamped to the allowed range', () => {
		expect(pollInterval(10)).toBe(MinPollIntervalMs)
		expect(pollInterval(10_000_000)).toBe(MaxPollIntervalMs)
	})

	test('changing it needs no reconnect', () => {
		const old = { ...noCameraConfig(), host: '192.168.0.10' }
		expect(canUpdateConfigWithoutRestarting(old, { ...old, pollInterval: 5000 })).toBe(true)
	})
})
