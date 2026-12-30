import type { CompanionActionDefinition } from '@companion-module/base'
import type { CustomCommandActionId } from './custom-command.js'
import type { ExposureActionId } from './exposure.js'
import type { FocusActionId } from './focus.js'
import type { ImageActionId } from './image.js'
import type { OSDActionId } from './osd.js'
import type { PanTiltActionId } from './pan-tilt.js'
import type { PowerActionId } from './power.js'
import type { PresetActionId } from './presets.js'
import type { SystemActionId } from './system.js'
import type { Vue4KActionId } from './vue4k.js'
import type { WhiteBalanceActionId } from './white-balance.js'
import type { ZoomActionId } from './zoom.js'

/**
 * A helper type to apply to a complete `CompanionActionDefinitions` for an
 * action ID enum.
 */
export type ActionDefinitions<ActionId extends string> = Record<ActionId, CompanionActionDefinition>

/** All module action IDs. */
export type VueActionId =
	| CustomCommandActionId
	| ExposureActionId
	| FocusActionId
	| ImageActionId
	| OSDActionId
	| PanTiltActionId
	| PowerActionId
	| PresetActionId
	| SystemActionId
	| Vue4KActionId
	| WhiteBalanceActionId
	| ZoomActionId
