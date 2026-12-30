// Renders the preset button images and writes them to
// src/assets/preset-images.ts.
//
// Run with `yarn icons` after changing an icon, a label or a color below.
// Every image is a 216×174 PNG: the area of a button below its top bar
// (72×58) at 3× resolution, so it stays sharp on large buttons.  It has a
// transparent background: the icon fills the top part, its label is rendered
// below it, and the button's own background color shows through.  The label is
// part of the image because Companion's text rendering doesn't fit it reliably
// below the icon.  Labels use Roboto Condensed (SIL Open Font License) from a
// dev dependency, and the letters inside icons are drawn as strokes, so the
// output doesn't depend on installed fonts.

import { Resvg } from '@resvg/resvg-js'
import { writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const LabelFont = require.resolve('@expo-google-fonts/roboto-condensed/700Bold/RobotoCondensed_700Bold.ttf')

const White = '#fff'
const Yellow = '#FFC21A'
const LightBlue = '#8EC8FF'
const SlashRed = '#E5332A'

const stroke = (color = White, width = 2.6) =>
	`stroke="${color}" stroke-width="${width}" fill="none" stroke-linecap="round" stroke-linejoin="round"`
const S = stroke()

// ---- letters, drawn in a box of width w and height h at (x, y) -------------

const glyphs = {
	A: (x, y, w, h) =>
		`M${x} ${y + h}L${x + w / 2} ${y}L${x + w} ${y + h}M${x + w * 0.22} ${y + h * 0.62}H${x + w * 0.78}`,
	M: (x, y, w, h) => `M${x} ${y + h}V${y}L${x + w / 2} ${y + h * 0.6}L${x + w} ${y}V${y + h}`,
	F: (x, y, w, h) => `M${x + w} ${y}H${x}V${y + h}M${x} ${y + h * 0.5}H${x + w * 0.8}`,
	'/': (x, y, w, h) => `M${x} ${y + h}L${x + w} ${y}`,
	1: (x, y, w, h) => `M${x} ${y + h * 0.25}L${x + w * 0.6} ${y}V${y + h}`,
	'×': (x, y, w, h) => `M${x} ${y + h * 0.35}L${x + w} ${y + h}M${x + w} ${y + h * 0.35}L${x} ${y + h}`,
	0: (x, y, w, h) => `M${x + w / 2} ${y}a${w / 2} ${h / 2} 0 1 0 0.01 0z`,
	d: (x, y, w, h) => `M${x + w} ${y}V${y + h}M${x + w} ${y + h * 0.72}a${w / 2} ${h * 0.28} 0 1 0 0 0.01`,
	B: (x, y, w, h) =>
		`M${x} ${y}V${y + h}H${x + w * 0.6}a${w * 0.4} ${h / 4} 0 0 0 0 ${-h / 2}H${x}M${x} ${y}H${x + w * 0.55}a${w * 0.35} ${h / 4} 0 0 1 0 ${h / 2}`,
}

/** Stroked text, centered on cx, `h` high, with the top at y. */
function letters(text, cx, y, h, color = White) {
	const w = h * 0.62
	const gap = h * 0.22
	const widths = [...text].map((ch) => (ch === '1' || ch === '/' ? w * 0.6 : w))
	const total = widths.reduce((a, b) => a + b, 0) + gap * (text.length - 1)
	let x = cx - total / 2
	let d = ''
	;[...text].forEach((ch, i) => {
		d += glyphs[ch](x, y, widths[i], h)
		x += widths[i] + gap
	})
	return `<path ${stroke(color, 2.4)} d="${d}"/>`
}

// ---- modifiers ---------------------------------------------------------------

/** A small +, −, reset or toggle mark in the top right corner. */
function badge(mark) {
	const x = 60
	const y = 9
	switch (mark) {
		case '+':
			return `<path ${S} d="M${x - 5} ${y}h10M${x} ${y - 5}v10"/>`
		case '-':
			return `<path ${S} d="M${x - 5} ${y}h10"/>`
		case 'reset':
			return `<path ${S} d="M${x + 5} ${y}a5 5 0 1 1-2-4"/><path ${S} d="M${x + 4} ${y - 7}v3h-3"/>`
		case 'toggle':
			return `<path ${S} d="M53 5h12l-3-3M65 13H53l3 3"/>`
		default:
			return ''
	}
}

let maskCount = 0

/** The icon crossed out by a red slash, with a transparent gap around it. */
function slashed(icon) {
	const id = `gap${maskCount++}`
	return (
		`<mask id="${id}"><rect width="72" height="40" fill="#fff"/>` +
		`<path d="M14 37L58 3" stroke="#000" stroke-width="10" stroke-linecap="round"/></mask>` +
		`<g mask="url(#${id})">${icon}</g>` +
		`<path d="M14 37L58 3" stroke="${SlashRed}" stroke-width="3.2" stroke-linecap="round"/>`
	)
}

// ---- building blocks -----------------------------------------------------

function sun(cx, cy, r, ray) {
	let rays = ''
	for (let i = 0; i < 8; i++) {
		const a = (i * Math.PI) / 4
		const c = Math.cos(a)
		const s = Math.sin(a)
		const r1 = r + 3
		const r2 = r + 3 + ray
		rays += `M${(cx + c * r1).toFixed(1)} ${(cy + s * r1).toFixed(1)}L${(cx + c * r2).toFixed(1)} ${(cy + s * r2).toFixed(1)}`
	}
	return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${Yellow}"/><path ${stroke(Yellow)} d="${rays}"/>`
}

const speedometer = (needle) =>
	`<path ${S} d="M16 32a20 20 0 1 1 40 0"/><path ${S} d="${needle}"/><circle cx="36" cy="32" r="2.5" fill="${White}"/>`
const magnifier = (plus) =>
	`<circle cx="31" cy="18" r="12" ${S}/><path ${S} d="M40 27l11 10"/>` +
	`<path ${S} d="M25 18h12${plus ? 'M31 12v12' : ''}"/>`
const focusBrackets = `<path ${S} d="M18 12V6h8M46 6h8v6M54 28v6h-8M26 34h-8v-6"/>`
const bars = (n) =>
	[0, 1, 2]
		.map((i) => {
			const attrs = i < n ? `fill="${White}"` : S
			return `<rect x="${25 + i * 9}" y="${28 - i * 8}" width="7" height="${8 + i * 8}" rx="1" ${attrs}/>`
		})
		.join('')
const modeBox = (text) => `<rect x="14" y="5" width="44" height="30" rx="5" ${S}/>` + letters(text, 36, 12, 16)
const aperture = `<circle cx="30" cy="20" r="14" ${S}/><path ${S} d="M30 6l6 12M44 20l-12 4M30 34l-6-11M16 20l12-4"/>`
const stopwatch = `<circle cx="30" cy="22" r="12" ${S}/><path ${S} d="M30 22V15M26 6h8M30 6v4M40 11l3-3"/>`
const expComp = `<rect x="21" y="5" width="30" height="30" rx="3" ${S}/><path ${S} d="M21 35L51 5M26 14h8M30 10v8M38 27h8"/>`
const wdr =
	`<rect x="16" y="7" width="36" height="26" rx="3" ${S}/>` +
	`<path d="M34 7h15a3 3 0 0 1 3 3v20a3 3 0 0 1-3 3H34z" fill="${White}"/><circle cx="25" cy="20" r="4" ${S}/>`
const bulb = `<path ${S} d="M32 30v-4a10 10 0 1 1 8 0v4zM32 35h8"/>`
const gain = letters('dB', 30, 11, 18)
const moon = `<path ${S} d="M40 6a14 14 0 1 0 10 24A12 12 0 0 1 40 6z"/>`
const whiteBalance = (text) =>
	`<path d="M36 6a14 14 0 0 0 0 28z" fill="#F5B867"/><path d="M36 6a14 14 0 0 1 0 28z" fill="#9CC3F5"/>` +
	`<circle cx="36" cy="20" r="14" ${S}/>` +
	letters(text, 36, 14, 12, '#000')
const swatch = (color) => `<circle cx="36" cy="20" r="14" fill="${color}"/>`
const colorDot = (color) => `<circle cx="28" cy="20" r="11" fill="${color}"/>`
const sharpness = `<path ${S} d="M16 32L36 6l20 26z"/><path d="M36 6l20 26H36z" fill="${White}"/>`
const gamma = `<path ${S} d="M16 6v28h40"/><path ${S} d="M17 33C22 12 34 8 54 7"/>`
const saturation =
	`<path ${S} d="M36 4c8 10 12 16 12 21a12 12 0 0 1-24 0c0-5 4-11 12-21z"/>` +
	`<path d="M25 26h22a11 11 0 0 1-22 0z" fill="${White}"/>`
let grain = ''
for (let r = 0; r < 4; r++) {
	for (let c = 0; c < 4; c++) {
		grain += `<circle cx="${24 + c * 8}" cy="${8 + r * 8}" r="${(r + c) % 2 ? 1.6 : 2.6}" fill="${White}"/>`
	}
}
const layers = `<path ${S} d="M36 6l18 8-18 8-18-8zM18 21l18 8 18-8M18 28l18 8 18-8"/>`
const dashed = (d) => `<path ${S} d="${d}" stroke-dasharray="3 4"/>`
const mirror = dashed('M36 4v32') + `<path ${S} d="M30 8v24L14 32z"/><path d="M42 8v24h16z" fill="${White}"/>`
const verticalFlip =
	dashed('M12 20h48') + `<path ${S} d="M22 15h28L22 4z"/><path d="M22 25h28L22 36z" fill="${White}"/>`
const bothFlip = dashed('M36 4v32M12 20h48') + `<path d="M30 16V7l-12 9zM42 24v9l12-9z" fill="${White}"/>`
const blackWhite = `<circle cx="36" cy="20" r="14" ${S}/><path d="M36 6a14 14 0 0 1 0 28z" fill="${White}"/>`
const tallyLight = (color) => `<circle cx="36" cy="20" r="14" fill="${color}"/>`
const remote =
	`<rect x="29" y="12" width="14" height="26" rx="3" ${S}/><circle cx="36" cy="20" r="2" fill="${White}"/>` +
	`<path ${S} d="M30 7a9 9 0 0 1 12 0M26 3a14 14 0 0 1 20 0"/>`
const menu = `<rect x="14" y="5" width="44" height="30" rx="3" ${S}/><path ${S} d="M21 13h22M21 20h30M21 27h16"/>`
const tracked =
	`<path ${S} d="M14 12V5h8M50 5h8v7M58 28v7h-8M22 35h-8v-7"/>` +
	`<circle cx="36" cy="14" r="5" fill="${White}"/><path d="M26 33a10 10 0 0 1 20 0z" fill="${White}"/>`
const lostPerson =
	`<circle cx="22" cy="14" r="5" ${stroke(LightBlue)} stroke-dasharray="3 3"/>` +
	`<path ${stroke(LightBlue)} d="M13 33a9 9 0 0 1 18 0" stroke-dasharray="3 3"/>` +
	`<path ${S} d="M36 20h8M40 16l4 4-4 4"/>`

/** Approximate light colors of white balance color temperatures. */
const KelvinColors = {
	2700: '#FFB46B',
	3000: '#FFBE7E',
	3200: '#FFC489',
	4000: '#FFD1A3',
	4500: '#FFDBBA',
	5000: '#FFE4CE',
	5600: '#FFEEE3',
	6000: '#FFF3EF',
	6500: '#FFF9FD',
}

// ---- the icons -----------------------------------------------------------

const icons = {
	// Pan/tilt speed
	SpeedUp: speedometer('M36 32l11-12') + badge('+'),
	SpeedDown: speedometer('M36 32L21 25') + badge('-'),

	// Lens
	ZoomIn: magnifier(true),
	ZoomOut: magnifier(false),
	FocusNear:
		focusBrackets + `<circle cx="36" cy="16" r="3" fill="${White}"/><path ${S} d="M36 19v10M36 25l-5-3M36 25l5-3"/>`,
	FocusFar: focusBrackets + `<path ${S} d="M24 29l8-12 5 7 4-5 7 10z"/>`,
	FocusAuto: focusBrackets + letters('AF', 36, 13, 14),
	FocusOnePush: focusBrackets + letters('1×', 36, 13, 14),
	LevelLow: bars(1),
	LevelMedium: bars(2),
	LevelHigh: bars(3),

	// Exposure
	ExposureAuto: modeBox('A'),
	ExposureManual: modeBox('M'),
	ExposureAutoManual: modeBox('A/M'),
	Shutter: stopwatch,
	ShutterUp: stopwatch + badge('+'),
	ShutterDown: stopwatch + badge('-'),
	Iris: aperture,
	IrisUp: aperture + badge('+'),
	IrisDown: aperture + badge('-'),
	Bright: sun(30, 20, 6, 4),
	BrightUp: sun(30, 20, 8, 5) + badge('+'),
	BrightDown: sun(30, 20, 4, 3) + badge('-'),
	BrightReset: sun(30, 20, 6, 4) + badge('reset'),
	ExposureCompensation: expComp,
	ExposureCompensationOff: slashed(expComp),
	ExposureCompensationToggle: expComp + badge('toggle'),
	ExposureCompensationUp: expComp + badge('+'),
	ExposureCompensationDown: expComp + badge('-'),
	ExposureCompensationReset: expComp + badge('reset'),
	WdrUp: wdr + badge('+'),
	WdrDown: wdr + badge('-'),
	WdrReset: wdr + badge('reset'),
	AntiFlicker: bulb,
	AntiFlickerOff: slashed(bulb),
	Backlight:
		sun(46, 14, 6, 4) +
		`<circle cx="26" cy="17" r="5" fill="${White}"/><path d="M16 37a10 10 0 0 1 20 0z" fill="${White}"/>`,
	GainUp: gain + badge('+'),
	GainDown: gain + badge('-'),
	GainReset: gain + badge('reset'),
	LowLightToggle: moon + badge('toggle'),

	// White balance
	WhiteBalanceAuto: whiteBalance('A'),
	WhiteBalanceOnePush: whiteBalance('1'),
	WhiteBalanceManual: whiteBalance('M'),
	...Object.fromEntries(Object.entries(KelvinColors).map(([k, color]) => [`Kelvin${k}`, swatch(color)])),
	RedGainUp: colorDot('#E5332A') + badge('+'),
	RedGainDown: colorDot('#E5332A') + badge('-'),
	RedGainReset: colorDot('#E5332A') + badge('reset'),
	RedGainSet: colorDot('#E5332A'),
	BlueGainUp: colorDot('#3B7FF5') + badge('+'),
	BlueGainDown: colorDot('#3B7FF5') + badge('-'),
	BlueGainReset: colorDot('#3B7FF5') + badge('reset'),
	BlueGainSet: colorDot('#3B7FF5'),

	// Image
	SharpnessUp: sharpness + badge('+'),
	SharpnessDown: sharpness + badge('-'),
	SharpnessReset: sharpness + badge('reset'),
	Gamma: gamma,
	Saturation: saturation,
	NoiseReduction2D: grain,
	NoiseReduction3D: layers,
	Mirror: mirror,
	MirrorOff: slashed(mirror),
	MirrorToggle: mirror + badge('toggle'),
	VerticalFlip: verticalFlip,
	VerticalFlipOff: slashed(verticalFlip),
	VerticalFlipToggle: verticalFlip + badge('toggle'),
	FlipBoth: bothFlip,
	FlipOff: slashed(bothFlip),
	BlackWhite: blackWhite,
	BlackWhiteOff: slashed(blackWhite),

	// Tally, IR, OSD
	TallyRed: tallyLight('#E5332A'),
	TallyGreen: tallyLight('#2FBF4A'),
	TallyOff: `<circle cx="36" cy="20" r="13" ${S}/>`,
	TallyCycle:
		`<circle cx="22" cy="20" r="7" fill="#2FBF4A"/><circle cx="38" cy="20" r="7" fill="#E5332A"/>` +
		`<circle cx="54" cy="20" r="6" ${S}/>`,
	IrRemote: remote,
	IrRemoteOff: slashed(remote),
	IrRemoteToggle: remote + badge('toggle'),
	OsdMenu: menu,

	// Auto tracking
	TrackingOff: slashed(tracked),
	TrackingRealTime: tracked + `<path ${S} d="M36 0v3M36 37v3M6 20h4M62 20h4"/>`,
	TrackingStage: tracked + `<path ${S} d="M8 38h56"/>`,
	TrackingArea: tracked + `<rect x="6" y="2" width="60" height="37" rx="2" ${S} stroke-dasharray="4 4"/>`,
	TrackingFraming: tracked + `<path ${S} d="M28 9l-4-4M44 9l4-4"/>`,
	TrackingToggle: tracked + badge('toggle'),
	LostGoHome: lostPerson + `<path ${S} d="M49 22l7-7 7 7M51 20v10h10V20"/>`,
	LostGoToPreset0: lostPerson + letters('0', 56, 12, 16),
	LostStay: lostPerson + `<path ${S} d="M56 12a5 5 0 0 1 5 5c0 4-5 10-5 10s-5-6-5-10a5 5 0 0 1 5-5z"/>`,
}

// ---- which preset shows what ---------------------------------------------

/** Button background colors of the preset groups (hex, as in Companion). */
const Colors = {
	PanTiltSpeed: 0x000080,
	Lens: 0x2e1229,
	Exposure: 0x3a1f06,
	WhiteBalance: 0x000000,
	Image: 0x0b2a2d,
	TallyIrOsd: 0x1e2808,
	Tracking: 0x222222,
}

/**
 * A label that differs between camera models: the Vue, the Vue 4K, and the
 * unknown model (which offers the presets of both).
 */
const byModel = (vue, vue4k, unknown) => ({ vue, vue4k, unknown })

/** Preset id → [icon, label, color group]. */
const looks = {
	speed_up_preset: ['SpeedUp', 'SPEED', 'PanTiltSpeed'],
	speed_down_preset: ['SpeedDown', 'SPEED', 'PanTiltSpeed'],

	zoom_in_preset: ['ZoomIn', 'ZOOM IN', 'Lens'],
	zoom_out_preset: ['ZoomOut', 'ZOOM OUT', 'Lens'],
	focus_near_preset: ['FocusNear', 'NEAR', 'Lens'],
	focus_far_preset: ['FocusFar', 'FAR', 'Lens'],
	auto_focus_preset: ['FocusAuto', 'AUTO', 'Lens'],
	focus_one_push_mode_preset: ['FocusOnePush', 'ONE PUSH', 'Lens'],
	af_sensitivity_1_preset: ['LevelHigh', 'AF HIGH', 'Lens'],
	af_sensitivity_2_preset: ['LevelMedium', 'AF NORMAL', 'Lens'],
	af_sensitivity_3_preset: ['LevelLow', 'AF LOW', 'Lens'],

	exposure_mode_preset: ['ExposureAutoManual', 'AUTO/MAN', 'Exposure'],
	exposure_mode_0_preset: ['ExposureAuto', 'FULL AUTO', 'Exposure'],
	exposure_mode_1_preset: ['ExposureManual', 'MANUAL', 'Exposure'],
	exposure_mode_2_preset: ['Shutter', 'SHUTTER', 'Exposure'],
	exposure_mode_3_preset: ['Iris', 'IRIS', 'Exposure'],
	exposure_mode_4_preset: ['Bright', 'BRIGHT', 'Exposure'],
	iris_up_preset: ['IrisUp', 'IRIS', 'Exposure'],
	iris_down_preset: ['IrisDown', 'IRIS', 'Exposure'],
	shutter_up_preset: ['ShutterUp', 'SHUTTER', 'Exposure'],
	shutter_down_preset: ['ShutterDown', 'SHUTTER', 'Exposure'],
	bright_up_preset: ['BrightUp', 'BRIGHT', 'Exposure'],
	bright_down_preset: ['BrightDown', 'BRIGHT', 'Exposure'],
	bright_reset_preset: ['BrightReset', 'BRIGHT', 'Exposure'],
	exposure_compensation_on_preset: ['ExposureCompensation', 'EXP COMP', 'Exposure'],
	exposure_compensation_off_preset: ['ExposureCompensationOff', 'EXP COMP', 'Exposure'],
	exposure_compensation_toggle_preset: ['ExposureCompensationToggle', 'EXP COMP', 'Exposure'],
	exposure_compensation_up_preset: ['ExposureCompensationUp', 'EXP COMP', 'Exposure'],
	exposure_compensation_down_preset: ['ExposureCompensationDown', 'EXP COMP', 'Exposure'],
	exposure_compensation_reset_preset: ['ExposureCompensationReset', 'EXP COMP', 'Exposure'],
	wdr_up_preset: ['WdrUp', 'WDR', 'Exposure'],
	wdr_down_preset: ['WdrDown', 'WDR', 'Exposure'],
	wdr_reset_preset: ['WdrReset', 'WDR', 'Exposure'],
	flicker_off_preset: ['AntiFlickerOff', 'FLICKER', 'Exposure'],
	flicker_50_preset: ['AntiFlicker', '50 Hz', 'Exposure'],
	flicker_60_preset: ['AntiFlicker', '60 Hz', 'Exposure'],
	backlight_toggle_preset: ['Backlight', 'BLC', 'Exposure'],
	gain_up_preset: ['GainUp', 'GAIN', 'Exposure'],
	gain_down_preset: ['GainDown', 'GAIN', 'Exposure'],
	gain_reset_preset: ['GainReset', 'GAIN', 'Exposure'],
	low_light_toggle_preset: ['LowLightToggle', 'LOW LIGHT', 'Exposure'],

	white_balance_0_preset: ['WhiteBalanceAuto', 'AUTO', 'WhiteBalance'],
	white_balance_3_preset: ['WhiteBalanceOnePush', 'ONE PUSH', 'WhiteBalance'],
	white_balance_5_preset: ['WhiteBalanceManual', 'MANUAL', 'WhiteBalance'],
	white_balance_one_push_trigger_preset: ['WhiteBalanceOnePush', 'TRIGGER', 'WhiteBalance'],
	red_gain_up_preset: ['RedGainUp', 'R GAIN', 'WhiteBalance'],
	red_gain_down_preset: ['RedGainDown', 'R GAIN', 'WhiteBalance'],
	red_gain_reset_preset: ['RedGainReset', 'R GAIN', 'WhiteBalance'],
	red_gain_set_preset: ['RedGainSet', 'R 128', 'WhiteBalance'],
	blue_gain_up_preset: ['BlueGainUp', 'B GAIN', 'WhiteBalance'],
	blue_gain_down_preset: ['BlueGainDown', 'B GAIN', 'WhiteBalance'],
	blue_gain_reset_preset: ['BlueGainReset', 'B GAIN', 'WhiteBalance'],
	blue_gain_set_preset: ['BlueGainSet', 'B 128', 'WhiteBalance'],
	awb_sensitivity_0_preset: ['LevelLow', 'AWB LOW', 'WhiteBalance'],
	awb_sensitivity_1_preset: ['LevelMedium', 'AWB NORMAL', 'WhiteBalance'],
	awb_sensitivity_2_preset: ['LevelHigh', 'AWB HIGH', 'WhiteBalance'],

	sharpness_up_preset: ['SharpnessUp', 'SHARPNESS', 'Image'],
	sharpness_down_preset: ['SharpnessDown', 'SHARPNESS', 'Image'],
	sharpness_reset_preset: ['SharpnessReset', 'SHARPNESS', 'Image'],
	gamma_0_preset: ['Gamma', byModel('DEFAULT', '0.45', 'DEFAULT / 0.45'), 'Image'],
	gamma_1_preset: ['Gamma', byModel('0.45', '0.48', '0.45 / 0.48'), 'Image'],
	gamma_2_preset: ['Gamma', '0.50', 'Image'],
	gamma_3_preset: ['Gamma', '0.55', 'Image'],
	gamma_4_preset: ['Gamma', '0.63', 'Image'],
	mirror_on_preset: ['Mirror', 'MIRROR', 'Image'],
	mirror_off_preset: ['MirrorOff', 'MIRROR', 'Image'],
	mirror_toggle_preset: ['MirrorToggle', 'MIRROR', 'Image'],
	picture_flip_on_preset: ['VerticalFlip', 'V-FLIP', 'Image'],
	picture_flip_off_preset: ['VerticalFlipOff', 'V-FLIP', 'Image'],
	picture_flip_toggle_preset: ['VerticalFlipToggle', 'V-FLIP', 'Image'],
	flip_0_preset: ['FlipOff', 'FLIP', 'Image'],
	flip_1_preset: ['Mirror', 'FLIP H', 'Image'],
	flip_2_preset: ['VerticalFlip', 'FLIP V', 'Image'],
	flip_3_preset: ['FlipBoth', 'FLIP H+V', 'Image'],
	picture_effect_0_preset: ['BlackWhiteOff', 'B&W', 'Image'],
	picture_effect_4_preset: ['BlackWhite', 'B&W', 'Image'],

	tally_red_preset: ['TallyRed', 'TALLY', 'TallyIrOsd'],
	tally_green_preset: ['TallyGreen', 'TALLY', 'TallyIrOsd'],
	tally_off_preset: ['TallyOff', 'TALLY', 'TallyIrOsd'],
	tally_cycle_preset: ['TallyCycle', 'TALLY', 'TallyIrOsd'],
	ir_receive_on_preset: ['IrRemote', 'IR', 'TallyIrOsd'],
	ir_receive_off_preset: ['IrRemoteOff', 'IR', 'TallyIrOsd'],
	ir_receive_toggle_preset: ['IrRemoteToggle', 'IR', 'TallyIrOsd'],
	osd_toggle: ['OsdMenu', 'OSD', 'TallyIrOsd'],

	tracking_mode_0_preset: ['TrackingOff', 'TRACKING', 'Tracking'],
	tracking_mode_1_preset: ['TrackingRealTime', 'REAL-TIME', 'Tracking'],
	tracking_mode_2_preset: ['TrackingStage', 'STAGE', 'Tracking'],
	tracking_mode_3_preset: ['TrackingArea', 'AREA', 'Tracking'],
	tracking_mode_4_preset: ['TrackingFraming', 'FRAMING', 'Tracking'],
	tracking_toggle_preset: ['TrackingToggle', 'TRACKING', 'Tracking'],
	tracking_sensitivity_0_preset: ['LevelHigh', 'HIGH', 'Tracking'],
	tracking_sensitivity_1_preset: ['LevelMedium', 'MEDIUM', 'Tracking'],
	tracking_sensitivity_2_preset: ['LevelLow', 'LOW', 'Tracking'],
	tracking_lost_0_preset: ['LostGoHome', 'LOST', 'Tracking'],
	tracking_lost_1_preset: ['LostGoToPreset0', 'LOST', 'Tracking'],
	tracking_lost_2_preset: ['LostStay', 'LOST', 'Tracking'],
}

for (const speed of [0, 5, 10, 15]) {
	looks[`zoom_in_speed_${speed}_preset`] = ['ZoomIn', `ZOOM IN ${speed}`, 'Lens']
	looks[`zoom_out_speed_${speed}_preset`] = ['ZoomOut', `ZOOM OUT ${speed}`, 'Lens']
}
for (const [id, kelvin] of Object.entries({
	15: 2700,
	1: 3000,
	19: 3200,
	2: 4000,
	8: 4500,
	4: 5000,
	39: 5600,
	10: 6000,
	6: 6500,
})) {
	looks[`white_balance_${id}_preset`] = [`Kelvin${kelvin}`, `${kelvin} K`, 'WhiteBalance']
}
for (let value = 0; value <= 14; value += 2) {
	looks[`saturation_${value}_preset`] = ['Saturation', `${60 + value * 10}%`, 'Image']
}
for (const [dim, icon] of [
	['2D', 'NoiseReduction2D'],
	['3D', 'NoiseReduction3D'],
]) {
	const id = dim.toLowerCase()
	looks[`nr${id}_0_preset`] = [icon, `${dim} NR OFF`, 'Image']
	for (let level = 1; level <= 7; level++) {
		looks[`nr${id}_${level}_preset`] = [icon, `${dim} NR ${level}`, 'Image']
	}
	looks[`nr${id}_8_preset`] = [icon, byModel(`${dim} NR 8`, `${dim} NR AUTO`, `${dim} NR 8 / AUTO`), 'Image']
}

// ---- rendering -------------------------------------------------------------

const MaxLabelSize = 13
const MinLabelSize = 9
const MaxLabelWidth = 68

const escapeXml = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const svgImage = (content) =>
	`<svg xmlns="http://www.w3.org/2000/svg" width="72" height="58" viewBox="0 0 72 58">${content}</svg>`

const labelText = (label, size) =>
	`<text x="36" y="55" text-anchor="middle" font-family="Roboto Condensed" font-weight="700" font-size="${size}" ` +
	`fill="${White}">${escapeXml(label)}</text>`

const resvgOptions = {
	background: 'rgba(0,0,0,0)',
	font: { fontFiles: [LabelFont], loadSystemFonts: false, defaultFontFamily: 'Roboto Condensed' },
}

/** The width of a label at a font size, in pixels. */
function labelWidth(label, size) {
	const box = new Resvg(svgImage(labelText(label, size)), resvgOptions).innerBBox()
	return box === undefined ? 0 : box.width
}

/** The largest font size (≤ MaxLabelSize) at which a label fits the button. */
function labelSize(label) {
	for (let size = MaxLabelSize; size > MinLabelSize; size -= 0.5) {
		if (labelWidth(label, size) <= MaxLabelWidth) return size
	}
	console.warn(`Label "${label}" is too long; it's shrunk to ${MinLabelSize}px.`)
	return MinLabelSize
}

/** Images are drawn in 72×58 button units and rendered at this scale. */
const Scale = 3

/** The icon, drawn in its 72×40 box, at the top of a 72×58 image, and the label below it. */
function render(icon, label) {
	const content = `<g transform="translate(6 0) scale(0.8333)">${icons[icon]}</g>` + labelText(label, labelSize(label))
	return new Resvg(svgImage(content), { ...resvgOptions, fitTo: { mode: 'zoom', value: Scale } })
		.render()
		.asPng()
		.toString('base64')
}

// Render every distinct image once.
const images = new Map()
const imageName = (icon, label) => {
	const key = `${icon}\n${label}`
	if (!images.has(key)) {
		if (icons[icon] === undefined) throw new Error(`No icon ${icon}`)
		images.set(key, { name: `I${images.size}`, png: render(icon, label) })
	}
	return images.get(key).name
}

const entries = Object.entries(looks).map(([id, [icon, label, group]]) => {
	const color = `0x${Colors[group].toString(16).padStart(6, '0')}`
	const png =
		typeof label === 'string'
			? imageName(icon, label)
			: `{ vue: ${imageName(icon, label.vue)}, vue4k: ${imageName(icon, label.vue4k)}, unknown: ${imageName(icon, label.unknown)} }`
	return `\t${id}: { bgcolor: ${color}, png64: ${png} },`
})

const out = `// Generated by scripts/build-icons.mjs (\`yarn icons\`): don't edit by hand.

import type { CameraModel } from '../camera/model.js'

${[...images.values()].map(({ name, png }) => `const ${name} = '${png}'`).join('\n')}

/** A preset button's image (216×174 PNG with a transparent background, as base64) and background color. */
export type PresetImage = {
	readonly bgcolor: number
	readonly png64: string | Readonly<Record<CameraModel, string>>
}

/** The image of every preset that has one, by preset id. */
export const PresetImages: Readonly<Record<string, PresetImage>> = {
${entries.join('\n')}
}
`
writeFileSync(new URL('../src/assets/preset-images.ts', import.meta.url), out)
console.log(`Wrote ${entries.length} preset images (${images.size} distinct) to src/assets/preset-images.ts`)
