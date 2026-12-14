// Regenerates the native iOS launch image (Splash.imageset): the checklist logo
// centred on brand navy. The web intro (src/components/LaunchIntro.tsx) draws
// the same logo at the same size — keep LOGO_PCT_OF_HEIGHT in sync with the
// stage size there (13 lvh). Run: node scripts/generate-launch-logo.mjs
import sharp from "sharp";
import { copyFileSync } from "node:fs";

const SIZE = 2732; // the image is scaled "aspect fill" to the screen
// Logo box as a share of the screen height (the 2732px square is fitted to the height).
const LOGO_PCT_OF_HEIGHT = 0.13;
const logoPx = Math.round(SIZE * LOGO_PCT_OF_HEIGHT);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${logoPx}" height="${logoPx}" viewBox="0 0 512 512">
  <rect x="90" y="112" width="85" height="85" rx="15" fill="none" stroke="#F18CBE" stroke-width="7" opacity="0.55"/>
  <rect x="210" y="137" width="200" height="36" rx="9" fill="#F18CBE" opacity="0.55"/>
  <rect x="90" y="213" width="85" height="85" rx="15" fill="#F18CBE"/>
  <rect x="210" y="238" width="200" height="36" rx="9" fill="#F18CBE"/>
  <rect x="90" y="314" width="85" height="85" rx="15" fill="none" stroke="#F18CBE" stroke-width="7" opacity="0.55"/>
  <rect x="210" y="339" width="200" height="36" rx="9" fill="#F18CBE" opacity="0.55"/>
</svg>`;

const dir = "ios/App/App/Assets.xcassets/Splash.imageset";
const out = `${dir}/Default@3x~universal~anyany.png`;
await sharp({ create: { width: SIZE, height: SIZE, channels: 4, background: { r: 0x14, g: 0x22, b: 0x3f, alpha: 1 } } })
  .composite([{ input: Buffer.from(svg), gravity: "centre" }])
  .png({ compressionLevel: 9 })
  .toFile(out);
for (const n of ["Default@1x~universal~anyany.png", "Default@2x~universal~anyany.png", "Default@1x~universal~anyany-dark.png", "Default@2x~universal~anyany-dark.png", "Default@3x~universal~anyany-dark.png"]) {
  copyFileSync(out, `${dir}/${n}`);
}
console.log("done", logoPx);
