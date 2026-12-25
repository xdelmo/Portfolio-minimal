# threejs-wedding-invite

Checked: 2026-12-25 at `677887f`

| Claim | State | Evidence |
| --- | --- | --- |
| Two friends wanted a wedding invitation for the phone; ivory satin, lace, pearls and the burgundy wax seal belong to the 3D envelope | verified | confirmed by the author, 2026-12-25; private code, `6d6daf2` |
| A link opened in WhatsApp over mobile data leaves little patience for a heavy 3D download, and a 60 fps loop would warm the phone for nothing | ask | private code, `6d6daf2`: product notes name WhatsApp and in-app browsers; the judgement is Emanuele's |
| Eleven content slides sit behind the envelope | verified | private code, `6d6daf2`; public demo, 2026-12-25: 13 sections, 11 without cover and closing |
| Title, description, opening: the envelope stops using the GPU; no loop while closed, its scene and renderer disposed once open | verified | public demo in headless Chromium (Metal), WebGL calls counted 2026-12-25: envelope draw calls unchanged over 3 s while closed; canvas removed after the tap |
| The description's one TypeScript config drives HTML and PWA, and the contrast tests read it | verified | private code, `6d6daf2`: the build plugin and the palette test load it; in Italian the tests are not "generated" |
| Geometry is generated in code; the envelope ships no GLTF meshes and no texture images | verified | private code, `6d6daf2`: no 3D or bitmap assets loaded by the envelope; textures are drawn on canvases |
| Each flap is an extruded shape from two quadratic Bézier edges with a scalloped outline, on a pivot at its outer hinge | verified | private code, `6d6daf2`; called by the scene constructor |
| Lace is painted on an offscreen 2D canvas as a height map: tulle net, cloth petals, leaves, eyelets, festoon borders | verified | private code, `6d6daf2`: the net is three line families, a triangular lattice, so "hexagonal" is not supported |
| One `bakeSurface()` turns the height map into colour, normal map and roughness map in one pixel pass | verified | private code, `6d6daf2`; callers: flap maps, and the seal without roughness |
| Ambient occlusion comes from a downscale and upscale blur, which is cheap and works on iOS Safari | verified | private code, `6d6daf2`: `drawImage` with high smoothing, the filter itself is the browser's choice; https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/filter (`filter` is not Baseline) |
| Pearls use one `InstancedMesh` per flap with clearcoat, iridescence and sheen, lit by `RoomEnvironment` via `PMREMGenerator` | verified | private code, `6d6daf2`; called for all four flaps |
| The seal is a 128-segment lathe with three sine harmonics on the rim, averaged seam normals, monogram rebaked when the font loads | verified | private code, `6d6daf2` |
| Most Three.js demos run a `requestAnimationFrame` loop continuously | verified | https://threejs.org/manual/pages/rendering-on-demand.html ("most Three.js examples render continuously") |
| While closed the scene draws one frame, then redraws only on resize, font load or the inner snapshot | verified | private code, `6d6daf2`; public demo: draw calls flat while closed |
| The envelope scene is a dynamic import; reopening in the same tab or `?opened=true` skips it | verified | private code, `6d6daf2`: `sessionStorage`, component returns before importing |
| Three.js still arrives in a lazy chunk with the lace frame behind the hero | verified | public demo, 2026-12-25: the Three.js chunk is not preloaded by the HTML; lace frame chunk imports it |
| If the chunk fails, the overlay dismisses itself and shows the invitation | verified | private code, `6d6daf2`: `catch` on the import; covered by the component tests in the source (not run) |
| A tap starts a 1,800 ms sequence: top flap with seal, then bottom, then sides (overlapping) | verified | private code, `6d6daf2`; called by the tap handler |
| At progress 1 the loop stops, the canvas unmounts and the scene's geometries, materials, textures and renderer are disposed | verified | private code, `6d6daf2`; public demo: not every GPU object is deleted (8 buffers, 4 textures, 3 framebuffers, 9 programs stay on the detached context) |
| Code block `loop` | verified | private code, `6d6daf2`: same tokens; one source comment and the first frame request are left out |
| Disposal resets the two unpack flags before `renderer.dispose()` | verified | private code, `6d6daf2`; called by both scenes |
| Without the reset a new renderer on the same context raises `INVALID_OPERATION` creating empty 3D textures; a StrictMode remount did so when the import was static | verified | https://registry.khronos.org/webgl/specs/latest/2.0/ ; three 0.187.0 `WebGLState` uploads data into 3D textures; private code, `2501c46` (static import); today the import is async; https://react.dev/reference/react/StrictMode (development only) |
| With reduced motion a tap opens at once | verified | private code, `6d6daf2` |
| The hero lace frame renders on creation and resize only; the snapshot paints one frame and forces context loss | verified | private code, `6d6daf2`; public demo: snapshot context lost |
| My friends' real invitation stays private; the public demo uses sample names | ask | private code, `6d6daf2`: the repository is private and the demo config uses sample data; whether the real site is private is Emanuele's to say |
| `VITE_COUPLE` picks the config behind the `@couple` alias; `runnerImport` reads it in the Vite config | verified | private code, `6d6daf2`; https://raw.githubusercontent.com/vitejs/vite/v8.4.1/packages/vite/src/node/ssr/runnerImport.ts |
| The plugin builds title, Open Graph tags, `Event` JSON-LD, `:root` variables, `manifest.json` and the service worker | verified | private code, `6d6daf2`; plugin used by the exported config |
| Code block cache hash and service worker (trimmed) | verified | private code, `6d6daf2`: same tokens, but the file list, manifest, precache list and emit are left out |
| A change to the config, bundle file names or couple assets changes the cache name, and old caches are deleted | verified | private code, `6d6daf2`: `activate` deletes other keys; shared public files are not in the hash; the name carries 8 hex characters of the SHA-1 |
| iOS Safari asks for media with `Range` and needs a 206 | verified | https://developer.apple.com/library/archive/documentation/AppleApplications/Reference/SafariWebContent/CreatingVideoforSafarioniPhone/CreatingVideoforSafarioniPhone.html ; https://web.dev/articles/sw-range-requests |
| The service worker slices the cached buffer into a 206 for `GET` requests with `Range` | verified | private code, `6d6daf2`; covered by a worker test in the source (not run); demo worker precaches the audio |
| Ivory, cream, burgundy and muted sepia are defined in the theme file; `createColors` gives hex, number and `rgb()`; CSS variables hold channels | verified | private code, `6d6daf2`; burgundy is also repeated in the dress code swatches |
| The test loads every couple config and checks eight text and background pairs at 4.5:1 | verified | private code, `6d6daf2`: the UI uses other pairs too (blush on burgundy, translucent ivory), so "all" is not supported |
| Code block palette test (trimmed) | verified | private code, `6d6daf2`: same tokens, one `it` left out |
| A low-contrast override on those pairs fails `vitest run`, which CI runs on pull requests into the default branch | verified | private code, `6d6daf2`: the build script runs no tests, so nothing proves it runs before a deploy |
| A one-weekend invitation does not justify paying for a backend | ask | opinion |
| `submitRSVP()` posts `text/plain` JSON, so no CORS preflight | verified | private code, `6d6daf2`; https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS |
| The Apps Script reply is readable across origins | ask | private code, `6d6daf2`: the client parses it; https://developers.google.com/apps-script/guides/content documents the redirect, not CORS; the demo has no endpoint |
| A 12 s `AbortController` covers `fetch` and `res.json()` | verified | private code, `6d6daf2` |
| A `responseId` kept in the browser makes a changed answer update the same row under a script lock | verified | private code, `6d6daf2`: saved only after a successful reply, so a retry after a lost reply can add a row |
| `setNumberFormat('@')` on the free-text columns stops Sheets evaluating a leading `=`, `+`, `-`, `@` | ask | private code, `6d6daf2` sets it on all four; https://developers.google.com/apps-script/reference/spreadsheet/range says `setValues` treats `=` as a formula and says nothing about text format; needs a live test |
| Height maps and normals are computed on the main thread while the inline SVG loader is shown | verified | private code, `6d6daf2` |
| Moving the drawing and `bakeSurface()` to a worker with `OffscreenCanvas` would take the texture work off the UI thread | verified | private code, `6d6daf2`: drawing happens outside `bakeSurface()`, and geometry and environment setup stay; https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas |
| A cold start can keep the first RSVP waiting | verified | one run, not official: https://github.com/psanders/micobro/pull/143 (8.9 s cold, 1.3 to 1.6 s warm) |
| Zero hosting cost suits a wedding; with hundreds of concurrent replies a small endpoint over a database is steadier | ask | opinion; https://developers.google.com/apps-script/guides/services/quotas (30 simultaneous executions per user) |
| The public demo with sample names answers at the linked address | verified | HTTP 200 on 2026-12-25 |
