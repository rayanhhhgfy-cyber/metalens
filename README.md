# MetaLens

Extract the metadata hiding inside any photo — camera, capture settings,
date, and GPS location — entirely in your browser. The photo never leaves
the device: there is no server, no upload, and no storage.

## What it reads

- **JPEG** — full APP1 EXIF parsing: TIFF header in both endiannesses,
  IFD0, Exif IFD, GPS IFD, Interop IFD. Make/model/software, dates,
  exposure time, f-number, ISO, focal length (+35mm equivalent), flash,
  white balance, metering, dimensions, orientation, artist/copyright,
  lens make/model, and GPS latitude/longitude/altitude/speed/direction
  with decimal conversion and a Google Maps link. XMP presence is flagged.
- **PNG** — IHDR dimensions/bit depth/color type, `tEXt`/`iTXt`/`zTXt`
  text chunks (zTXt inflated via `DecompressionStream` when available),
  `pHYs` DPI, `tIME`, ICC profile name, and `eXIf` EXIF.
- **WebP** — RIFF chunk listing, VP8/VP8L/VP8X dimensions and flags,
  `EXIF` chunk parsing, XMP detection.
- **TIFF** — direct TIFF/EXIF parsing.
- **HEIC** — detected and explained (browsers cannot decode it); file
  info is still shown.
- Any image: name, size, type, dimensions, megapixels, aspect ratio.

## Features

- Drag & drop, file picker, or paste from clipboard; multiple files with
  a switcher list.
- Grouped report (Camera / Capture / GPS / File details) plus a raw tag
  table with every tag found.
- Copy the report as JSON or download it.
- **Strip metadata & download a clean copy** — re-encodes through canvas
  (JPEG/PNG) so EXIF/GPS are gone before you share.
- Arabic (RTL) and English.
- Metadata strings are untrusted input and are always escaped before
  rendering.

## Run locally

Any static server works:

```bash
npx serve .
# or
python3 -m http.server
```

## Structure

- `exif.js` — pure parser module (browser + Node, no dependencies).
- `app.js` — UI, i18n, rendering, strip/download actions.
- `index.html` — page and styles.

Built by [Rayyan Aljamal](https://github.com/rayanhhhgfy-cyber).
