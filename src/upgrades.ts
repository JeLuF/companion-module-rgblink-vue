import type { CompanionStaticUpgradeScript } from '@companion-module/base'
import type { RawConfig } from './config.js'

/**
 * This module starts fresh (it is not an upgrade of a previous module id), so
 * no upgrade scripts are needed yet.  Add scripts here when action ids or
 * option encodings change in a released version.
 */
export const UpgradeScripts: CompanionStaticUpgradeScript<RawConfig>[] = []
