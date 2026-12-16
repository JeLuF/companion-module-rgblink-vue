import { runEntrypoint } from '@companion-module/base'
import { VueInstance } from './instance.js'
import { UpgradeScripts } from './upgrades.js'

runEntrypoint(VueInstance, UpgradeScripts)
