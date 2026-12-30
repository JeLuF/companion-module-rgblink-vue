# companion-module-rgblink-vue

See [HELP.md](./companion/HELP.md) and [LICENSE](./LICENSE)

## Getting started

Executing a `yarn` command should perform all necessary steps to develop the module. If it doesn't, follow the steps below.

First, download and install module dependencies using `yarn install`. You can then build the module using `yarn build`. The module can be loaded by Companion by adding a symlink to the module folder to the [`companion-module-dev`](https://github.com/bitfocus/companion-module-base/wiki) you specify in your Companion installation's settings. (Or you can simply clone the module into a folder inside `companion-module-dev`.)

Use `yarn lint` to check code style and `yarn lint --fix` to fix mechanically-fixable formatting errors. Use `yarn test` to run module tests. The module includes a Github workflow that lints module code and runs tests when you push to Github or create a PR, so you can check lint/testing results for your pushes in the "Actions" tab of your Github repository.

The preset button images are drawn in `scripts/build-icons.mjs`, which also sets which preset shows which icon, label and background colour. The labels are rendered into the images with Roboto Condensed. After a change, run `yarn icons` to regenerate `src/assets/preset-images.ts`.

Run `yarn dev` to compile module code, then watch for changes to automatically recompile it. This is a useful way to quickly test code changes as you work on them.

## Origin

This module is a fork of [companion-module-ptzoptics-visca](https://github.com/bitfocus/companion-module-ptzoptics-visca) (v4.0.0). It keeps that module's VISCA-over-TCP transport and test suite. The camera commands and actions were rewritten from the VISCA command list in the RGBlink Vue PTZ user manual (chapter 6.1).

`src/actions/actions-bytes.test.ts` checks every action against the exact bytes in the manual.

See `VERIFICATION-CHECKLIST.md` for testing the module on a real camera.
