import { describe, expect, test } from 'vitest'
import { computeCustomCommandAndOptions } from './custom-command.js'
import { MockContext } from '../__tests__/mock-context.js'

describe('custom command ultimate bytes sent', () => {
	test('no parameters', async () => {
		const context = new MockContext()

		const actionOptions = {
			custom: '81 0A 11 54 00 FF',
			command_parameters: '',
		}

		const { command, paramValues } = await computeCustomCommandAndOptions(actionOptions, context)
		expect(command.toBytes(paramValues)).toStrictEqual([0x81, 0x0a, 0x11, 0x54, 0x00, 0xff])
	})

	test('one parameter, no variables', async () => {
		const context = new MockContext()

		const actionOptions = {
			custom: '81 0A 11 54 00 FF',
			command_parameters: '9',
			parameter0: '5',
		}

		const { command, paramValues } = await computeCustomCommandAndOptions(actionOptions, context)
		expect(command.toBytes(paramValues)).toStrictEqual([0x81, 0x0a, 0x11, 0x54, 0x05, 0xff])
	})

	test('one parameter, nonexistent variable', async () => {
		const context = new MockContext()

		const actionOptions = {
			custom: '81 0A 11 54 00 FF',
			command_parameters: '9',
			parameter0: '$(internal:custom_doesnt_exist)',
		}

		const { command, paramValues } = await computeCustomCommandAndOptions(actionOptions, context)
		expect(command.toBytes(paramValues)).toStrictEqual([0x81, 0x0a, 0x11, 0x54, 0x00, 0xff])
	})

	test('one parameter, existing variable', async () => {
		const context = new MockContext()
		context.setVariable('internal:custom_does_exist', '8')

		const actionOptions = {
			custom: '81 0A 11 54 00 FF',
			command_parameters: '9',
			parameter0: '$(internal:custom_does_exist)',
		}

		const { command, paramValues } = await computeCustomCommandAndOptions(actionOptions, context)
		expect(command.toBytes(paramValues)).toStrictEqual([0x81, 0x0a, 0x11, 0x54, 0x08, 0xff])
	})

	test('one parameter, two variables', async () => {
		const context = new MockContext()
		context.setVariable('internal:custom_one', '3')
		context.setVariable('internal:custom_two', '1')

		const actionOptions = {
			custom: '81 0A 11 54 00 FF',
			command_parameters: '9',
			parameter0: '$(internal:custom_two)$(internal:custom_one)',
		}

		const { command, paramValues } = await computeCustomCommandAndOptions(actionOptions, context)
		expect(command.toBytes(paramValues)).toStrictEqual([0x81, 0x0a, 0x11, 0x54, 0x0d, 0xff])
	})

	test('two parameters, two variables', async () => {
		const context = new MockContext()
		context.setVariable('internal:custom_one', '2')
		context.setVariable('internal:custom_two', '1')

		const actionOptions = {
			custom: '81 0A 11 54 00 FF',
			command_parameters: '2; 9',
			parameter0: '7',
			parameter1: '$(internal:custom_two)$(internal:custom_one)',
		}

		const { command, paramValues } = await computeCustomCommandAndOptions(actionOptions, context)
		expect(command.toBytes(paramValues)).toStrictEqual([0x81, 0x7a, 0x11, 0x54, 0x0c, 0xff])
	})
})
