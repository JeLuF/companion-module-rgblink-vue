import { ModuleDefinedCommand } from '../../command.js'

// These commands aren't part of the RGBlink Vue command set.  They're defined
// here only because the transport tests (inherited from the PTZOptics module)
// use them as arbitrary, parameterless commands with known bytes.

/** PTZOptics "focus lock" command bytes: `81 0A 04 68 02 FF`. */
export const FocusLock = new ModuleDefinedCommand([0x81, 0x0a, 0x04, 0x68, 0x02, 0xff])

/** PTZOptics "OSD toggle" (recall preset 95) bytes: `81 01 04 3F 02 5F FF`. */
export const OnScreenDisplayToggle = new ModuleDefinedCommand([0x81, 0x01, 0x04, 0x3f, 0x02, 0x5f, 0xff])
