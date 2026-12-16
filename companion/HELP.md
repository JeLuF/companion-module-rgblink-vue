# RGBlink Vue PTZ

Controls RGBlink Vue PTZ cameras with VISCA over TCP. The module sends raw VISCA packets, without the Sony VISCA-over-IP header, to the camera's VISCA TCP port.

## Configuration

- **Camera IP**: the camera's IP address.
- **VISCA TCP port**: defaults to `5678`. If the module stays disconnected, check the camera's network settings for its VISCA TCP port.
- **Debug logging**: logs every message sent and received. Turn this on while verifying the camera.

## Actions

| Group          | Actions                                                                                                                                                                                                                                                                                                       |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Power          | Standby only. In standby the camera drops off the network, so it can't be switched on over IP: wake it with the IR remote or a power cycle.                                                                                                                                                                   |
| Zoom           | In / Out / Stop, In / Out at variable speed (0–15), Zoom to Position (supports Learn)                                                                                                                                                                                                                         |
| Focus          | Auto / Manual (Learn), Near / Far / Stop, Near / Far at variable speed, Focus to Position (Learn), Zoom and Focus to Position (Learn)                                                                                                                                                                         |
| White balance  | Mode: Auto, 3000K, 4000K, 5000K, 6500K, One Push, Manual (Learn); One Push Trigger; Red / Blue gain Reset / Up / Down / Set (Learn)                                                                                                                                                                           |
| Exposure       | Mode: Full Auto, Manual, Shutter priority, Iris priority, Bright (Learn); Shutter, Iris, Bright, Exposure compensation and WDR strength Reset / Up / Down / Set (Learn); Gain limit (Learn); Exposure compensation On / Off (Learn); Backlight compensation (Learn); Anti-flicker Off / 50 Hz / 60 Hz (Learn) |
| Image          | Sharpness (aperture) Reset / Up / Down / Set (Learn); 2D NR 0–7; 3D NR 0–8; Gamma; Saturation 60–200 %; Brightness; Contrast; Mirror; Vertical flip; Combined flip (all with Learn)                                                                                                                           |
| Presets        | Save / Recall / Clear, presets 0–254, optionally from a variable                                                                                                                                                                                                                                              |
| Pan/tilt       | 8 directions and Stop at the module's P/T speed; P/T speed set / up / down; Home; P/T Reset; Move to Absolute Position (Learn); Move Relative; Set Limit (Learn) / Clear Limit                                                                                                                                |
| OSD            | Open / Close / Toggle; Navigate (moves the menu cursor). The camera offers no VISCA command to select a menu item or go back                                                                                                                                                                                  |
| System         | Video format (Learn); IR remote receive On / Off / Toggle (Learn); Tally off / red / green                                                                                                                                                                                                                    |
| Custom command | Send any VISCA bytes                                                                                                                                                                                                                                                                                          |

"Learn" reads the camera's current value into the action's options.

For "Set" actions where the RGBlink manual gives no value range (shutter, iris, bright, exposure compensation, sharpness, brightness, contrast, R/B gain), the module takes raw VISCA values 0–255. Use "Learn" to see the values the camera uses.

## Button presets

Ready-made buttons cover zoom (also at speeds 0, 5, 10 and 15), focus, white balance modes, One Push trigger and red/blue gain, every exposure mode, iris, shutter, Bright, exposure compensation, WDR, anti-flicker, backlight compensation, image settings (sharpness, gamma, saturation, 2D/3D noise reduction, mirror, vertical flip, combined flip), tally (including a green → red → off cycle), IR remote on/off/toggle, pan/tilt, the OSD menu, and save/recall for presets 0–254.

The tally cycle button can't show the current colour, because the camera has no tally inquiry.

## Not implemented

Camera ID write, IR key-press return, factory reset, Address Set, IF_Clear and Command Cancel are left out on purpose. Use "Custom command" if you need them.

## Custom command

Specify the bytes beginning with `81` and ending with `FF`, e.g. `81 01 04 00 02 FF`. The camera must answer with ACK and Completion. Parameters: give half-byte offsets of zeroed nibbles (e.g. `9` for `81 01 04 53 0p FF`) and fill them from expressions.
