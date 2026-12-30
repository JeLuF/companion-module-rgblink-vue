import { InstanceStatus } from '@companion-module/base'
import { createServer, type Server, type Socket } from 'node:net'
import { afterEach, describe, expect, test } from 'vitest'
import { FocusFarStandard } from '../../camera/focus.js'
import type { Host } from '../../config.js'
import { type PartialInstance, VISCAPort } from '../port.js'

const instance: PartialInstance = {
	log: () => {},
	updateStatus: () => {},
	debugLogging: false,
}

let server: Server | null = null
let port: VISCAPort | null = null

afterEach(async () => {
	port?.close('test done', InstanceStatus.Disconnected)
	await new Promise<void>((resolve) => (server === null ? resolve() : server.close(() => resolve())))
	server = null
	port = null
})

/** Wait until `predicate` holds. */
async function until(predicate: () => boolean): Promise<void> {
	for (let i = 0; i < 200 && !predicate(); i++) {
		await new Promise((resolve) => setTimeout(resolve, 5))
	}
	expect(predicate()).toBe(true)
}

describe('VISCAPort idle state', () => {
	test('idle only while connected with no message awaiting a reply or Completion', async () => {
		let camera: Socket | null = null
		const received: Buffer[] = []
		server = createServer((socket) => {
			camera = socket
			socket.on('data', (data) => received.push(data))
		})
		const tcpPort = await new Promise<number>((resolve) => {
			server!.listen(0, '127.0.0.1', () => {
				const addr = server!.address()
				resolve(typeof addr === 'object' && addr !== null ? addr.port : 0)
			})
		})

		port = new VISCAPort(instance)
		expect(port.connected).toBe(false)
		expect(port.idle).toBe(false)

		port.open('127.0.0.1' as Host, tcpPort)
		await port.connect()
		await until(() => camera !== null)
		expect(port.connected).toBe(true)
		expect(port.idle).toBe(true)

		const result = port.sendCommand(FocusFarStandard)
		await until(() => received.length > 0)
		expect(port.idle).toBe(false) // waiting for ACK

		camera!.write(Buffer.from([0x90, 0x41, 0xff]))
		await new Promise((resolve) => setTimeout(resolve, 20))
		expect(port.idle).toBe(false) // waiting for Completion

		camera!.write(Buffer.from([0x90, 0x51, 0xff]))
		expect(await result).toBeUndefined()
		expect(port.idle).toBe(true)
	})
})
