# Barcelona, Spain — Editorial Oral Presentation

> **Final Project — Intensive Basic 4** · Presenters: **Javier Paredes & Rosberg Daniel**  
> Built with **React 19**, **Vite 6**, **TypeScript**, **Tailwind CSS v4**, **Three.js**, **CesiumJS (Google Photorealistic 3D Tiles)**, **GSAP**, and **Motion**.

---

## Presenter Controls & Hotkeys

| Key | Action |
|---|---|
| `→` / `Space` / `PageDown` | Advance one step (or move to next scene) |
| `←` / `PageUp` | Go back one step (or previous scene) |
| `0` | Return immediately to Scene 00 (3D Planet Earth) |
| `1` – `5` | Jump directly to Scenes 01–05 |
| `T` | Toggle private Teleprompter drawer (verbatim oral script, closed by default) |
| `H` | Hide / show minimal floating HUD |
| `F` | Toggle fullscreen mode |
| `Shift + G` | Hidden settings modal (switch Cesium Google 3D Tiles / NASA 3D Globe) |

---

## Scene Architecture

- **Scene 00 · Planet Earth (`EarthStage`)** — Hybrid 3D Earth:
  - **Built-in NASA 3D Globe (Three.js):** 360° real Milky Way celestial sphere, NASA Blue/Black Marble day-night GLSL shader, moving cloud shell, Rayleigh atmospheric glow, and animated **Lima, Peru → Barcelona, Spain** flight arc.
  - **Optional Google Photorealistic 3D Tiles (CesiumJS):** Same photorealistic 3D satellite & building engine as Google Earth (including Sagrada Familia and Eixample in real 3D). Activates automatically when a free Cesium ion token is configured.
- **Scene 01 · Intro & Best Time to Visit *(Javier)*** — `SlatShutterHero` (8 vertical slats revealing Barceloneta + `May & September · 22°C · Low Crowds`) transitioning into WebGL `MorphGallery`.
- **Scene 02 · Locations & Services *(Rosberg)*** — `HorizontalDepthFade` stepping through El Prat Airport, Downtown Hotels & Restaurants, Banks & ATMs, Pharmacies & Hospitals, and Fast Metro.
- **Scene 03 · Vacation Activities *(Javier)*** — `WorksWheel` (2D Ring unfolding into 3D Drum): Sagrada Familia, Park Güell, Paella & Barceloneta Beach, Museums (MNAC), La Rambla, and FC Barcelona Match.
- **Scene 04 · Clothes to Pack *(Rosberg)*** — `RadialSpreadHero` with 7 cohesive editorial lookbook items (`Light T-Shirts`, `Shorts`, `Sunglasses`, `Light Jacket`, `Sneakers`, `Sunscreen`, `Water`) + editorial contrast overlay **`✕ Shouldn't Bring: Heavy Winter Coats`**.
- **Scene 05 · 5-Day Budget & Closing *(Javier & Rosberg)*** — Fullscreen Bento breakdown with live 1080p golden-hour flight video (`$1,000` Flights · `$400` Hotels · `$350` Food/Metro/Activities → spotlight `~$1,750 USD` + `€ Euros Carry Cash`), click any card to expand in fullscreen lightbox modal → twilight closing **`Thank you for your attention!`**.

---

## Activating Google Photorealistic 3D Tiles (CesiumJS)

1. Create a free Community account at [ion.cesium.com](https://ion.cesium.com/).
2. Open **Asset Depot** → search **Google Photorealistic 3D Tiles** → click **Add to my assets**.
3. Copy your default **Access Token** from **Access Tokens**.
4. Either:
   - Paste it directly into the gear button (`NASA 3D Globe ⚙`) in the top-right corner of Scene 00, **or**
   - Create a `.env` file locally (and add the environment variable in Vercel):
     ```env
     VITE_CESIUM_ION_TOKEN=your_token_here
     ```

If no token is set (or if Cesium fails to load), the app seamlessly runs the built-in **Three.js NASA + Milky Way 3D Globe**.

---

## Local Development & Build

```bash
npm install
npm run dev
npm run build
```

All photography and globe textures are compressed to `.avif` (~4.5 MB total for 33 HD assets) for instant loading during live screen-sharing.
