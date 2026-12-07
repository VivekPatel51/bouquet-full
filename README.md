# bouquet-full 💐

**Live:** https://vivekpatel51.github.io/bouquet-full/ (add a message with `?msg=Happy%20birthday`)

A fuller second version of [bouquet](https://github.com/VivekPatel51/bouquet): an animated 3D bouquet drawn in glowing points and lines, with the same art style, palette, staggered bloom, wind sway, camera and 3-song music player.

![original vs fuller](docs/screenshots/compare.png)

**What's fuller (compared with the original):**

| | original | bouquet-full |
|---|---|---|
| Flower heads | 22 | 46 |
| Stargazer lilies | 3 | 6 open, plus 8 closed buds on the same stems |
| Phalaenopsis sprays | 2 sprays, 5–7 blooms | 3 sprays (one cascading down the front), 7–8 blooms each, longer arches |
| Chrysanthemums | 3 | 5, larger (R 0.5) with ~35% more quills |
| Spray roses | 4 single heads | 11 heads on 4 branching stems |
| Baby's breath | 12 sprigs | 20 sprigs, more florets per cluster |
| Eucalyptus and fern | 12 sprigs | 31 sprigs: a rim collar plus sprigs placed in the gaps between heads |
| Stems in the bundle | 36 thin lines | 35 thick tubes with nodes, lily, rose and mum leaves, branching near the top |
| Points per petal | 1× | 1.35× |
| Binding | loose | tight spiral: each stem crosses the tie on the side opposite its head |

Gap fillers are placed automatically: candidate spots on the dome are scored by their distance to everything already placed, and the emptiest are filled first, so no dark holes show between heads.

| Phone (390×844) | Phone landscape |
|---|---|
| <img src="docs/screenshots/phone.png" width="260"> | <img src="docs/screenshots/phone-landscape.png" width="420"> |

![desktop](docs/screenshots/desktop.png)

The art style comes from [Kenzamn/lily](https://github.com/Kenzamn/lily) (`lily.html`). Its `petalSurface()`, `frame(center, axis)`, seeded randomness, hair fibres and connecting lines are reused and extended here. Rendering uses three.js, the intro is a GSAP timeline, and there is no build step.

## Performance

- **Draw calls:** the whole bouquet is 4 draw calls (points, connection lines, hair lines, motes). Every flower is merged into one static buffer, and blooming, stem growth and wind all run in the vertex shader. This does the job instancing would do here (one draw call for many objects), while still letting every flower have its own shape. Bloom post-processing adds its own passes on top.
- **Group data:** per-flower state (bloom, stem growth, sway, centre) lives in a small float texture, so the 132 animated groups don't hit uniform limits on phones.
- **Quality tiers:** `high` ≈ 1.2M points (desktop), `med` ≈ 510k (phones), `low` ≈ 370k (weak GPUs). Measured with Playwright on an RTX 4070 laptop: 60 fps on desktop and 60 fps on the emulated phone.
- **Automatic fallback:** if fps stays below 30 for 2 s, the page drops one tier: fewer points and a lower pixel ratio. Below `low` there is a `min` tier (≈ 245k points, pixel ratio 1). After that it keeps trimming resolution. Buffers are split into quality levels while they're built, so a drop just shortens the draw range, with no rebuild and no hitch. `?q=` turns the fallback off.
- **Build:** about 2.5 s on desktop (`high`) and about 1 s for `med` on a fast laptop. The "tap to open" screen is plain HTML, so it shows straight away while the flowers are generated.

## Run locally

From this folder:

```sh
npx serve .
```

Then open the URL it prints (usually http://localhost:3000). Any static file server works. Opening `index.html` straight from disk won't work, because ES-module import maps need http.

### URL options

| Param | Effect |
|---|---|
| `?msg=Happy%20birthday` | Shows a message that fades in at the end. It is cleaned first: control and bidi characters and `< >` are removed, it is capped at 160 characters, and it is inserted with `textContent`. If empty, nothing is shown. |
| `?q=high\|med\|low` | Forces a quality tier and turns off the automatic fallback. By default the tier is picked automatically: phones get `med`, and weak GPUs or low-memory phones get `low`. |
| `?debug` | Shows a lil-gui tuning panel (bloom, wind, hair, brightness, orbit, replay) and an fps readout. It is never loaded without this flag. |
| `?still` | Skips to the finished bouquet and freezes the camera. Used for `og-image.png`. |
| `?zoom=0.56&ty=1.3` | Camera framing for stills. |
| `?solo=lily\|orchid\|mum\|rose\|breath\|green` | Renders a single flower type. Add `&anim=1` to loop its bloom. |

### Flower test pages

`tests/` has one page per generator (`tests/lily.html`, `tests/orchid.html`, …). Each loops closed → open → closed, so you can check the unfurl in isolation.

## Music

The page opens on a **tap to open 💐** screen. Phones block autoplay, so that tap starts the bloom animation and track 1 at the same moment. The playlist is **Mice on Venus → Subwoofer Lullaby → Sweden** by C418, and it loops.

**Player:**
- **Controls:** a glass pill at the bottom has ⏮ previous, ⏯ play/pause, ⏭ next and 🔇 mute. Each button is a 44 px touch target.
- **Keyboard:** Space plays or pauses, ← goes to the previous song, → to the next.
- **Fades:** music fades in from silence on the first tap. Each song crossfades into the next over 2 s, and skipping fades over 0.5 s.
- **Title:** "Sweden — C418" fades in when the song changes, then dims.

**Behind the scenes:**
- **Two decks:** audio runs through two `<audio>` decks routed into Web Audio gain nodes. iOS ignores `audio.volume`, so the fades have to go through Web Audio.
- **Loading:** only the current track and the next one are ever fetched.
- **Errors:** a file that fails to load is skipped quietly.

The files in `music/` are 128 kbps MP3s encoded with ffmpeg, with their title and artist tags kept:

```sh
ffmpeg -i "<source>.mp3" -map 0:a -c:a libmp3lame -b:a 128k -map_metadata 0 -id3v2_version 3 music/sweden.mp3
```

`?still` and `?solo=` skip the tap screen and the music.

## How it works

- **Generators.** Each flower type is a function `makeX(center, axis, seed, palette)` that appends point and line geometry to shared buffers:
  - `makeLily`: 6 recurved tepals using the original petal maths, with freckles, long stamens and rust anthers.
  - `makeOrchid`: an arching (or cascading) spray with 7–8 blooms that shrink toward the tip, plus 4 end buds. Each bloom has 3 sepals, 2 broad petals and a cupped magenta labellum.
  - `makeMum`: 230–380 quilled tube petals in a golden-angle spiral. They are incurved (football) or hooked (spider).
  - `makeRose`: about 20–26 cupped petals in a Fibonacci spiral, with an `open` amount for half-open roses.
  - `makeBreath`: an L-system (`X → F[+X][-X]FX | F[-X]F[+X]X`, `F → FF`) with hundreds of tiny floret clusters.
  - `makeEucalyptus` and `makeFern`: the greenery.
  - `addStem`, `addBranch`, `addLeaf`, `stemNode`, `addLilyBud`: thick tube stems with nodes, lance (lily), lobed (mum) and 5-leaflet (rose) leaves, side branches for sprays, and closed lily buds.
- **Bloom on the GPU.** Every vertex stores its open position, a mid-shape control point and a closed bud position. The vertex shader blends them along a quadratic Bézier, driven by each flower's bloom value, so petals unfurl on the GPU with no per-frame CPU work.
- **Arrangement.** Heads sit on a dome and are relaxed so they don't overlap. Lilies and orchids are at the back and top, mums and roses in the middle, and breath and greenery fill the gaps and the edge. Stems are thick tubes that cross through a tight binding disk under the ribbon, each on the side opposite its head, with a slight spiral twist below the tie. Spray roses, the double lily, baby's breath and greenery share stems that branch near the top.
- **Determinism.** `GLOBAL_SEED = 20261206` and each flower gets its own seed, so the bouquet is identical on every load. Shape and point sampling use separate random streams, so the shapes don't change between quality tiers.
- **Animation.** The intro is a GSAP timeline of about 8 s: stems draw upward, the wrap and ribbon draw in, greenery unfurls, flowers bloom back to front, and baby's breath sparkles last. After that it idles with layered-sine wind (a different phase per stem), points drifting off the petals, and a slow pulse on the bloom pass.
- **Rendering.** The whole bouquet is 4 draw calls (points, connection lines, hair lines, drifting motes) plus the `UnrealBloomPass` passes. That's about 18 GL calls per frame in total. Per-flower state is read from a 256×2 float texture with `texelFetch`.
- **Controls.** OrbitControls: drag to rotate, pinch to zoom. The slow auto-orbit resumes 4 s after you let go. `touch-action:none` stops page scroll and bounce.

## Measured

Measured with Playwright (Chromium, ANGLE/D3D11) on an RTX 4070 laptop:

| Run | Tier | Points | fps |
|---|---|---|---|
| Desktop 1440×900 | high | 1.22M | 60 (vsync-capped, min 57) |
| Phone emulation 390×844 @3× | med | 509k | 60 |
| Software GL (SwiftShader, phone emulation) | low → min after 2 s | 366k → 244k | 8 → 19, then pixel ratio trimmed to 0.75 |

The software-GL run only shows the fallback working. The 30 fps target on a real mid-range phone has not been measured on hardware. Check it on a device with `?debug`, which shows fps, tier and point count.

## Deploy to GitHub Pages

```sh
git init && git add . && git commit -m "bouquet-full"
gh repo create bouquet-full --public --source=. --push
gh api -X POST repos/{owner}/bouquet-full/pages -f "source[branch]=main" -f "source[path]=/"
gh api repos/{owner}/bouquet-full/pages/builds/latest     # wait for "built"
```

The site is then at `https://<user>.github.io/bouquet-full/`. Update `og:url`, `og:image` and `twitter:image` in `index.html` to that absolute URL so the link shows a preview card in iMessage and SMS.

Versions are pinned through the import map on jsDelivr: `three@0.187.0`, `gsap@3.15.1` and `lil-gui@0.21.0` (debug only). `pmndrs/postprocessing` was reviewed but not used, because three's built-in `UnrealBloomPass` gave the soft halo this style needs with one less dependency.

## Credits

The petal geometry and point-and-line style are adapted from [Kenzamn/lily](https://github.com/Kenzamn/lily). The bloom-as-a-growth-value idea comes from [codeKonami/Procedural-Flower](https://github.com/codeKonami/Procedural-Flower). Built on [three.js](https://threejs.org) and [GSAP](https://gsap.com).
