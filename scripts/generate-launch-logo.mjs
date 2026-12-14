// Regenerates the native iOS launch image (Splash.imageset): plain brand navy,
// no logo. The logo is drawn only once, by the web intro
// (src/components/LaunchIntro.tsx), so launch screen and intro are one screen
// and the logo can never jump between two differently sized copies.
// Run: node scripts/generate-launch-logo.mjs
import sharp from "sharp";
import { copyFileSync } from "node:fs";

const SIZE = 2732;

const dir = "ios/App/App/Assets.xcassets/Splash.imageset";
const out = `${dir}/Default@3x~universal~anyany.png`;
await sharp({ create: { width: SIZE, height: SIZE, channels: 4, background: { r: 0x14, g: 0x22, b: 0x3f, alpha: 1 } } })
  .png({ compressionLevel: 9 })
  .toFile(out);
for (const n of ["Default@1x~universal~anyany.png", "Default@2x~universal~anyany.png", "Default@1x~universal~anyany-dark.png", "Default@2x~universal~anyany-dark.png", "Default@3x~universal~anyany-dark.png"]) {
  copyFileSync(out, `${dir}/${n}`);
}
console.log("done");
