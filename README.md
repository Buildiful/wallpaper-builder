# Wallpaper Builder by Buildiful®

Create wallpapers for phones and computers. Combine photos and text, choose a screen size, and export a PNG or JPEG.

## Quick start

From this folder:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000/. Serve the site over HTTP rather than opening `index.html` directly.

## Use

- Choose a native-screen preset or enter custom width and height in pixels and select **Apply**.
- Add text or images. Drag a layer on the canvas to move it; drag its lower-right handle to scale around its center. New images are inserted beneath text by default. Use the layer list to select, reorder, duplicate or delete any layer.
- Adjust font, size, style, alignment, color, wrapping width, line spacing or shadow. Image layers support fit, fill, proportional sizing and opacity.
- Toggle guides or preview without affecting the exported image. On the focused canvas, the arrow keys move the selected layer by one pixel (Shift for ten); Delete removes it. Undo and redo are available.
- Select PNG or JPEG and export. Your phone or computer's wallpaper settings may add cropping, zoom, blur or interface overlays. The guides are approximate, not model-specific.

## Screen presets

The selection emphasizes widely sold models from 2026, with older compatible sizes and generic phone and desktop resolutions. The listed dimensions describe native display resolution, not a guarantee about how each operating system crops a wallpaper. Custom dimensions support 64–8192 px per side and a maximum of 32 megapixels, subject to browser memory and canvas limits.

Sales context: Counterpoint Research, Global Handset Model Sales Tracker (Q1 2026 report, May 5, 2026; Q2 2026 report, August 26, 2026).

Manufacturer specifications: [Apple iPhone 17](https://www.apple.com/iphone-17/specs/), [iPhone 17 Pro](https://support.apple.com/en-us/125090), [iPhone 17 Pro Max](https://support.apple.com/en-us/125091), [iPhone 17e](https://www.apple.com/iphone-17e/specs/), [iPhone Air](https://www.apple.com/iphone-air/specs/), [iPhone 16](https://www.apple.com/iphone-16/specs/), [Samsung Galaxy S26 series](https://www.samsung.com/ca/mobile-buying-guide/introducing-galaxy-s26-series/), [Galaxy A series](https://developer.samsung.com/galaxy-emulator-skin/galaxy-a.html), [Google Pixel 11](https://store.google.com/us/product/pixel_11_specs), [Pixel 11 Pro and XL](https://store.google.com/us/product/pixel_11_pro_specs), and [Xiaomi Redmi A5](https://www.mi.com/global/product/redmi-a5/specs/). Presets can be expanded in `js/presets.js`.

## Privacy and limitations

The editor processes user text, imported raster images and exports entirely in the browser. Designs are held in memory and are not saved when the page closes or reloads. Up to 40 layers are supported, with image imports limited to 40 MB and 50 megapixels per file. Image support depends on the browser (animated images export as stills); HEIC and SVG are not supported. Fonts use locally available system fonts and may fall back to another face on different devices.

This tool uses Buildiful Analytics v2.1.0, unchanged from the supplied module. The two allowlisted events indicate successful image import or wallpaper export, without content or names. Analytics starts only on the official hostname, subject to regional and browser privacy choices. See [Privacy](privacy.html) and [ANALYTICS.md](ANALYTICS.md). Before deploying, verify the GA4 property settings and review the analytics regional policy.

## Deployment

Publish the contents of this folder to a static host with the `wallpaper-builder` path; all local module and asset URLs are relative. For GitHub Pages, retain `.nojekyll` and include all files. There are no build steps, API keys or server dependencies.

## Architecture and tests

- `js/presets.js`: device dimensions and validation.
- `js/render.js`: shared output and preview rendering, text wrapping, layer geometry and resizing.
- `js/editor.js`: controls, pointer/keyboard input, layer state, undo/redo, file handling and export.
- `editor.css`: editor-specific layout; shared theme and analytics remain separate.

Run `node --test tests/render.test.mjs` to check geometry, size limits, presets, draw order and rendering calls. For browser QA, test at desktop and mobile widths; import photos, move/resize layers, reorder, undo/redo, export both formats, verify the exact pixel dimensions and check that editing guides are absent. Test dark mode and check the privacy page. On the official hostname, verify the analytics consent cases in ANALYTICS.md.

## License

MIT for application code; official Buildiful® names and brand assets are excluded. See LICENSE and TRADEMARKS.md.
