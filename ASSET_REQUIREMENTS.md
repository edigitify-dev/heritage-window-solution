# Asset requirements

Everything marked TEMPORARY renders today from procedural stand-ins. Nothing below is real Heritage product imagery or specification.
Drop real files in the listed paths; the code points at them (see "Where it plugs in").

## Cinematic hero (stages 01-09)

| # | Asset | Stage | Why | Spec | Camera / lighting | Status |
|---|---|---|---|---|---|---|
| 1 | **Slat material set**: albedo + normal + roughness (seamless) | 04, 05 | Macro shots read the surface at ~5 px/mm. Today the slats borrow `public/textures/blind-fabric.png` (a grey woven fabric), so wood grain from the storyboard is NOT reproduced | 4096x4096, PNG/JPG (KTX2 later), sRGB albedo, linear normal/roughness | Flat, top-down, even soft light, no shadows | TEMPORARY |
| 2 | **Slat profile macro photo** (end-on cross-section + edge) | 05 | Verify real slat curvature, thickness and edge finish. Profile is currently a generic arc (`sag`/`thick`/`chord` in `lib/cinematic/sceneConfig.ts`) | 3000px+ wide, 3:2, JPG | Straight onto the slat end, soft side light | TEMPORARY geometry |
| 3 | **Operating mechanism photos**: braided cord, ladder strings, tilt/lift hardware, any clip or ring | 06 | The mechanism is a generic venetian build-up taken from the storyboard (two braided cords, ladder tapes, a metal ring). Must match the real product | 3000px+, 3:2, JPG, plus the part names | Straight on, neutral light, plain background | TEMPORARY geometry, **confirm** |
| 4 | **Real finish list**: name, colour and swatch texture per finish (4-8) | 04, 07 | Swatches are 4 neutral placeholders (`data/productVariations.ts`, `verified:false`). Nothing here is a real colour range | 1024x1024 seamless, WebP/JPG, one per finish, + names | Flat, even light | TEMPORARY |
| 5 | **Fabric close-ups** (optional, per finish) | 07 | Gives each swatch its own weave instead of one tinted texture | 2048x2048 | Raking light to show weave | not started |
| 6 | **Interior room plate** (floor-to-ceiling window with blinds closed/half open) | 01-03 | Room, sofa, plant and light are a procedural stand-in. A real render/photo (or GLB) will look far better | 3840x2160, 16:9 (+ a 9:16 crop for mobile) | Eye height, warm low sun, blinds ~50% open | TEMPORARY |
| 7 | **Product photo per category** (10, same lighting) | 08 | The collection panels are drawn procedurally (`ProductCollection.tsx`). Also used by the existing collection section | 2:3 portrait, 1600x2400, WebP, `public/images/products/<slug>.webp` | Consistent light and background | TEMPORARY |
| 8 | Mobile macro stills (optional) | 04-07 | Only needed if the lite tier should use photos instead of 3D | 1600px wide, WebP | Same shots as the 3D path | optional |
| 9 | Confirm categories + copy for the 9 unverified products | 08 | `data/products.ts` marks 9 of 10 `verified:false` | text | n/a | open |

## Pre-existing placeholders (unchanged)
Intro window photo, 10 product photos, fabric swatches for the configurator, before/after pair, project photos, partner logos, logo SVG.

## Where it plugs in
- Slat/fabric textures: `components/cinematic/BlindMaterials.tsx` (the `TextureLoader` path, and per-finish `map` in `data/productVariations.ts`).
- Real GLB for the room: replace `components/cinematic/Room.tsx`.
- Real panel photos: replace the `DRAW` table in `components/cinematic/ProductCollection.tsx` with `TextureLoader` calls on `/images/products/<slug>.webp`.
- Camera framing is in `lib/cinematic/sceneConfig.ts` (`CAMERA_TARGETS`) and `cameraKeyframes.ts`; re-tune after real assets change proportions.
