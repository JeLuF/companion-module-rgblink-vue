# RGBlink Vue PTZ

Controls RGBlink Vue (1080p) and Vue 4K PTZ cameras with VISCA over TCP. The module sends raw VISCA packets, without the Sony VISCA-over-IP header, to the camera's VISCA TCP port.

## Configuration

- **Camera IP**: the camera's IP address.
- **VISCA TCP port**: defaults to `1259`. If the module stays disconnected, check the camera's network settings for its VISCA TCP port.
- **Camera model**: _Detect automatically_ (default), _Vue (1080p)_ or _Vue 4K_. Automatic detection asks the camera for its auto-tracking mode (`81 09 01 32 FF`) once connected: the Vue (1080p) rejects that question with a syntax error, the Vue 4K answers it. The log shows "Detected camera model: …". Until the model is known, or if the camera doesn't answer, the module offers the actions of both models.
- **Feedback poll interval (ms)**: how often the camera is asked for the values that feedbacks show (default 1000 ms, 250–60000 ms). Changing it doesn't reconnect.
- **Debug logging**: logs every message sent and received. Turn this on while verifying the camera.

## Camera models

The module offers only the actions and button presets of the model in use:

- **Vue (1080p) only:** tally light; interlaced and 720p30/25/29.97 video formats; 2D noise reduction 0–7; gamma 0 = "Default".
- **Vue 4K only:** auto tracking, One Push AF mode, AF sensitivity and zone, AWB sensitivity, colour temperatures 2400–7100 K, gain, low-light mode, black & white picture effect, 4K video formats; 2D/3D noise reduction level 8 = Auto; gamma 0 = 0.45, 1 = 0.48.

The variable `camera_model` (e.g. `$(vue:camera_model)`, with your connection's label) shows the model in use.

## Actions

| Group          | Actions                                                                                                                                                                                                                                                                                                       |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Power          | Standby only. In standby the camera drops off the network, so it can't be switched on over IP: wake it with the IR remote or a power cycle.                                                                                                                                                                   |
| Zoom           | In / Out / Stop, In / Out at variable speed (0–15), Zoom to Position (supports Learn)                                                                                                                                                                                                                         |
| Focus          | Auto / Manual (Learn), Near / Far / Stop, Near / Far at variable speed, Focus to Position (Learn), Zoom and Focus to Position (Learn)                                                                                                                                                                         |
| White balance  | Mode: Auto, One Push, Manual and colour temperatures (Vue: 3000/4000/5000/6500 K; Vue 4K: 2400–7100 K in 100 K steps) (Learn); One Push Trigger; Red / Blue gain Reset / Up / Down / Set (Learn)                                                                                                              |
| Exposure       | Mode: Full Auto, Manual, Shutter priority, Iris priority, Bright (Learn); Shutter, Iris, Bright, Exposure compensation and WDR strength Reset / Up / Down / Set (Learn); Gain limit (Learn); Exposure compensation On / Off (Learn); Backlight compensation (Learn); Anti-flicker Off / 50 Hz / 60 Hz (Learn) |
| Image          | Sharpness (aperture) Reset / Up / Down / Set (Learn); 2D NR (Vue 0–7, Vue 4K 0–8/Auto); 3D NR 0–8; Gamma; Saturation 60–200 %; Brightness; Contrast; Mirror; Vertical flip; Combined flip (all with Learn)                                                                                                    |
| Presets        | Save / Recall / Clear, presets 0–254, optionally from a variable                                                                                                                                                                                                                                              |
| Pan/tilt       | 8 directions and Stop at the module's P/T speed; P/T speed set / up / down; Home; P/T Reset; Move to Absolute Position (Learn); Move Relative; Set Limit (Learn) / Clear Limit                                                                                                                                |
| OSD            | Open / Close / Toggle; Navigate (moves the menu cursor). The camera offers no VISCA command to select a menu item or go back                                                                                                                                                                                  |
| System         | Video format (Learn; 4K formats on the Vue 4K); IR remote receive On / Off / Toggle (Learn); Tally off / red / green (Vue only)                                                                                                                                                                               |
| Vue 4K only    | Auto tracking mode, sensitivity, figure size, custom figure position, action and time when the target is lost (Learn); Focus Mode: One Push AF; AF sensitivity / zone (Learn); AWB sensitivity (Learn); Gain Reset / Up / Down / Set (0–14); Low-light mode; Picture effect off / black & white (Learn)       |
| Custom command | Send any VISCA bytes                                                                                                                                                                                                                                                                                          |

"Learn" reads the camera's current value into the action's options.

For "Set" actions where the RGBlink manual gives no value range (shutter, iris, bright, exposure compensation, sharpness, brightness, contrast, R/B gain), the module takes raw VISCA values 0–255. Use "Learn" to see the values the camera uses.

## Feedbacks

| Feedback                    | Highlights the button while the camera is in the chosen … | Inquiry          |
| --------------------------- | --------------------------------------------------------- | ---------------- |
| Auto Tracking Mode (Vue 4K) | auto-tracking mode (Off, Real-time, Stage, Area, Framing) | `81 09 01 32 FF` |
| Focus Mode                  | focus mode (Auto, Manual; One push on the Vue 4K)         | `81 09 04 38 FF` |
| White Balance Mode          | white balance mode or colour temperature                  | `81 09 04 35 FF` |
| Exposure Mode               | exposure mode (Full Auto, Manual, Shutter, Iris, Bright)  | `81 09 04 39 FF` |

The camera doesn't report changes by itself, so the module polls it, but only for the values that a placed feedback uses. Without feedbacks, nothing is polled. Polling never competes with your buttons: the module sends one inquiry at a time, only when no command is waiting for the camera's reply, and pauses for 0.3 s after each message it sends for you. After such a message it refreshes all polled values, so a feedback follows a change you made within about 0.3 s; changes made elsewhere (IR remote, web UI) show within one poll interval. If the camera rejects an inquiry, it isn't polled again until the module reconnects. While the camera is unreachable, the feedbacks are off.

The mode presets (tracking, focus, white balance, exposure) come with these feedbacks.

## Button presets

Ready-made buttons cover zoom (also at speeds 0, 5, 10 and 15), focus, white balance modes, One Push trigger and red/blue gain, every exposure mode, iris, shutter, Bright, exposure compensation, WDR, anti-flicker, backlight compensation, image settings (sharpness, gamma, saturation, 2D/3D noise reduction, mirror, vertical flip, combined flip), tally (including a green → red → off cycle), IR remote on/off/toggle, pan/tilt, the OSD menu, and save/recall for presets 0–254.

The tally cycle button can't show the current colour, because the camera has no tally inquiry.

On the Vue 4K there are also buttons for auto tracking (each mode, on/off, sensitivity, target lost), One Push AF, AF and AWB sensitivity, gain, low-light mode and black & white.

Most presets show an image with its label below it, both part of the image, so the button text is empty; the pan/tilt arrows, Home and save/recall keep their look. Up/down/reset buttons carry a small +, − or ↺; "off" buttons show the "on" image crossed out in red; toggles carry ⇄. Each group has its own background colour (lens aubergine, exposure dark orange, image dark cyan, tally/IR/OSD dark lime, auto tracking dark grey, pan/tilt speed navy, white balance black). The images are transparent, so you can give a button any background colour.

## Not implemented

Camera ID write, IR key-press return, factory reset, Address Set, IF_Clear and Command Cancel are left out on purpose, and so is the Vue 4K's "CAM PresetSpeed" (`8x 01 01 0p FF`), which looks misprinted in its manual. Use "Custom command" if you need them.

## Custom command

Specify the bytes beginning with `81` and ending with `FF`, e.g. `81 01 04 00 02 FF`. The camera must answer with ACK and Completion. Parameters: give half-byte offsets of zeroed nibbles (e.g. `9` for `81 01 04 53 0p FF`) and fill them from expressions.
