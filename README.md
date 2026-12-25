<div align="center">
  <img src="public/frog.svg" width="84" alt="Cóc, the coffee cart owner" />
  <h1>CÓC · Cà phê vỉa hè</h1>
  <p>A miniature coffee cart on the lid of a Vietnamese phin, by the Hàn River in Đà Nẵng.</p>
  <p><strong>Creator: <a href="https://github.com/nirussvn0">NirussVn0</a></strong></p>
  <p><a href="#quick-start">Quick start</a> · <a href="#at-the-cart">Drinks</a> · <a href="#build-and-check">Build &amp; test</a> · <a href="docs/DESIGN.md">Art direction</a></p>
</div>

## Quick start

**Offline edition:** After installing dependencies, run `npm run build:offline` and open `artifacts/COC.html`. This self-contained file runs without a server or network. Generated builds, captures and model exports stay out of Git.

**Working on the site?** Use Node.js 24 or Node.js 22.12+ on the 22.x line. Run these commands **in the folder containing `package.json`**:

```sh
npm ci
npm run dev
```

Open the URL printed by Vite, usually [localhost:5173](http://localhost:5173). If a download breaks with `ECONNRESET`, try `npm ci --prefer-offline --maxsockets=3` before starting the server again.

## At the cart

Scroll, swipe vertically, use **← / →**, or open **Mục lục**. Drag sideways on the miniature to look behind the cart. Tap the frog to place an order.

| Order | What’s in the glass |
| :--- | :--- |
| **Đen đá** | Black phin coffee over ice, with a roasted finish. |
| **Sữa đá** | A layer of condensed milk waiting at the bottom. Stir from below. |
| **Bạc xỉu** | More milk than coffee, with a softer finish. |
| **Cà phê muối** | A cap of salted cream. Try a sip before stirring. |

Choose **Ít đá** for less ice or **Thêm kem** for extra cream. The cart remembers your last drink on this device when browser storage is available.

### A slow pour

1. **Đĩa lọc** — set the filter plate on the glass.
2. **Thân phin** — fit the chamber filled with ground coffee.
3. **Nước sôi** — pour from the kettle and let the grounds bloom.
4. **Nắp phin** — set the miniature street back on top. Watch three drops fall, then choose **Thưởng thức**.

Tap the glass to stir. **Ngắm cầu Rồng** lifts the phin away for a view of the bridge. The sound button starts the river ambience and the sounds of metal, water and ice. Sound is off until you choose it.

<details>
  <summary>Three things to try after your first cup</summary>

- Tap the clock to trade sunrise for sunset.
- Ask Cóc to pick another drink by tapping the frog at the counter.
- Stir three times, letting each swirl finish. Watch the dragon’s mouth.

</details>

Use **Tab** and **Enter** to operate the controls, **Esc** to dismiss the map, and **Home** to start over. The pause button still lets you assemble the phin. System reduced motion is respected. Without WebGL 2 the journey uses still renders instead of a rotatable model.

## Build and check

```sh
npm run build
npm run preview
```

Publish the contents of `dist/` on a static HTTP server. Relative asset URLs also work in a subdirectory. If the browser blocks local HTML files, serve the build with `python3 -m http.server 3000 --directory dist` and visit [localhost:3000](http://localhost:3000).

| Command | Result |
| :--- | :--- |
| `npm test` | Runs the production journey in Chromium after a build. Captures and results go to `artifacts/qa/`. |
| `npm run build:offline` | Packages the current source as `artifacts/COC.html`. Copy it to the root to refresh the standalone edition. |
| `npm run test:offline` | Exercises that HTML with the browser offline and checks for network requests. |

The checks use `/usr/bin/chromium` when present. Otherwise install the Playwright browser with `npx playwright install chromium`.

### Scene assets

The live cart and phin are built in Three.js, not loaded from the GLB exports. Start `npm run dev -- --port 5173 --strictPort` before running these optional tools in another terminal:

- `npm run render:stills` — refresh wide and portrait fallback poses in `public/stills/`.
- `npm run render:frames` — refresh the opening camera sequence in `public/motion/` for software renderers.
- `npm run export:models` — export and reload the two static GLBs in `artifacts/models/`.

For a different development port, set `COC_URL` for these commands. Append `?stats` to the site URL and call `window.journeyStats()` in the browser console to inspect the renderer and current chapter.

## Credits

Created by **[NirussVn0](https://github.com/nirussvn0)**. CÓC is a fictional cart. The [design notes](docs/DESIGN.md) include the local references behind it. Licenses for Three.js, GSAP, Be Vietnam Pro and Lobster are in [`public/licenses/`](public/licenses/).
