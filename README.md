<div align="center">

# 🖨️ New Year Fortune Press

**Turn a hand crank and print a little good fortune for the new year**

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Canvas](https://img.shields.io/badge/Canvas-2D-772F39?style=for-the-badge)](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![MIT License](https://img.shields.io/badge/License-MIT-C89458?style=for-the-badge)](LICENSE)

</div>

---

## ✨ Highlights

- Drag a ratcheting hand crank, use the keyboard, or print with one click. The animation inks the plate, makes the impression, and feeds the paper out of the press.
- Choose from four starting decks and twelve fortunes. Add decks, revise messages, choose seals, and set draw weights.
- Personalize a print and save it as a 960 × 1200 PNG. Canvas draws guilloché borders, paper grain, type, and the chosen seal.
- Change the New Year edition, imprint, ink palette, starting deck, and visitor controls. Save an editable JSON project.
- Export the exact widget you previewed as one JavaScript file with the runtime, settings, photo, and font.

## 🖨️ Work with the press

1. Open **Workshop** and choose a collection in **Decks**. Edit a fortune and select **Print proof** to run that exact print in the **Press room**.
2. In **Design**, change the invitation, imprint, and ink palette. In **Settings**, set the edition and choose the visitor controls.
3. In the preview, pick a wish and drag the crank clockwise. A click or Enter starts an automatic print. Right Arrow advances the focused crank one step at a time. **Finish print** completes a partial turn.
4. Choose **Save PNG** to keep the printed fortune. The sound switch starts synthesized mechanical sounds on demand. The press follows the browser’s reduced-motion preference.

Draw weights are relative to the remaining fortunes in the chosen deck. Each choice, including **Any wish**, keeps its own draw history for the current widget session. The cycle starts over after every fortune in that pool has printed. A proof leaves the draw history intact.

## 🧩 Add the press to a website

Choose **Export code → Download JS**, upload `new-year-fortune.js`, and paste this snippet wherever the press should appear.

```html
<div id="new-year-fortune"></div>
<script defer src="/assets/new-year-fortune.js"
  data-target="#new-year-fortune"></script>
```

Edit **Script path or URL** to match the uploaded file and use a unique element ID for each press on the page. The widget uses Shadow DOM and responds to the width of its container. It runs in the browser with the dependencies and assets bundled into the file.

The host page can listen for completed visitor prints. The event detail includes the New Year edition, deck ID, fortune ID, and title.

```js
document.addEventListener('new-year-fortune:printed', ({ detail }) => {
  console.log(detail.year, detail.deck, detail.fortune, detail.title)
})
```

With a nonce-based Content Security Policy, set the nonce on the script tag to apply it to the widget stylesheet. The bundled photo and font are data URLs. PNG downloads use a blob URL.

## 🧪 Test the integration

- **Test embed** opens the current export in a plain HTML page inside the editor. Try the narrow container, the host page disclosure, and the print event.
- **Download test HTML** saves the same page with its script included. Open the file directly in a browser to test offline.
- Visit `/embed-demo.html` on the dev server or deployed site to try the default press and its event on a plain HTML page.
- Run `npm test` to check the draw cycle and weights, crank angles, project round-trip, and embed markup.

## 🛠️ Tech Stack

| Layer | Technology |
| --- | --- |
| Studio | React 19, TypeScript 5.9, Lucide React, CSS |
| Press and export | Canvas 2D, CSS transforms, Web Audio, Shadow DOM |
| Project files | Versioned JSON and browser localStorage |
| Tests | Node.js test runner |
| Build | Vite 8, npm, Node.js 24.14.0 |
| Hosting | Netlify or Cloudflare Pages |

## 🧱 Architecture

The React editor and the JavaScript export mount the same press runtime. The crank and the automatic print advance a shared progress value. The renderer draws the chosen fortune at the impression and commits the draw when the paper finishes feeding. It schedules animation frames during automatic printing and redraws the Canvas at print boundaries.

```text
react-new-year-fortune-press/
├── public/
│   ├── embed-demo.html
│   └── fonts/
├── src/
│   ├── press/            # Draws, press motion, artwork, and standalone widget
│   ├── studio/           # Project files and embed exports
│   ├── ui/               # Inspector, preview, and dialogs
│   ├── App.tsx
│   └── index.css
├── tests/
├── netlify.toml
├── wrangler.jsonc
└── vite.config.ts
```

## 🚀 Local Development

Use the Node.js version in [.node-version](.node-version).

```bash
npm ci
npm run dev
```

`npm run build` checks TypeScript and generates `dist/`. The build includes the studio, demo page, and standalone `new-year-fortune.js`. Run `npm run preview` to serve the production output.

## 🌐 Deployment

### Netlify

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start)

Import the GitHub repository and select the production branch.

| Netlify setting | Value |
| --- | --- |
| Base directory | Leave blank for a standalone repository. Set `react-new-year-fortune-press` for a nested project. |
| Build command | `npm run build` |
| Publish directory | `dist` |
| Node.js | `24.14.0` from `.node-version` |

The repository includes [netlify.toml](netlify.toml). [Netlify Vite guide](https://docs.netlify.com/build/frameworks/framework-setup-guides/vite/)

### Cloudflare Pages

[![Deploy to Cloudflare Pages](https://img.shields.io/badge/Deploy_to_Cloudflare_Pages-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://dash.cloudflare.com/?to=/:account/workers-and-pages)

Choose **Create application** → **Continue to Pages** → **Import an existing Git repository**, then select the repository and production branch.

| Pages setting | Value |
| --- | --- |
| Framework preset | React (Vite) |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | Leave blank for a standalone repository. Set `react-new-year-fortune-press` for a nested project. |

Choose **Save and Deploy**. The output directory is also configured in [wrangler.jsonc](wrangler.jsonc). [Cloudflare Pages build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/)

## 🖼️ Artwork

The letterpress photograph was generated with the built-in ImageGen tool and saved as [letterpress.webp](src/press/letterpress.webp). The [favicon](public/press-icon.png) is cropped from the photograph. The printed paper, ornaments, and seals are drawn procedurally in Canvas.

<details>
<summary>Letterpress photograph prompt</summary>

> Create a single 3:2 landscape editorial photograph for a New Year fortune printing workshop. Frame a real compact antique tabletop platen letterpress, painted deep oxblood red with aged brass rollers and a black iron frame, sitting on a dark burgundy workbench. A couple of blank warm ivory cotton cards and tiny scattered foil paper stars beside it. Close three-quarter side view, machine clearly recognizable and placed slightly left of center, entire main mechanism inside frame. Keep the lowest sixth of the image deep shadow, and the far right edges quiet and dark. Directional warm studio light from upper left catches the brass and the tooth of the paper. Rich burgundy, lamp black, muted copper, a little honey gold. Photoreal tactile luxury stationery campaign, subtle film grain, ordinary lens, understated New Year detail. This is a finished photograph, not a mockup, not a web interface. No readable text, numbers, labels, type, people, hands, products with logos, trees, ornaments, watermarks or scene panels.

</details>

## 📄 License

The code is [MIT](LICENSE). Dependency notices ship with the build. The standalone script carries the Fraunces notice. [Fraunces license](public/fonts/Fraunces-LICENSE) · [Inter license](public/fonts/Inter-LICENSE)
