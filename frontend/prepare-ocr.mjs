import { copyFile, mkdir } from "node:fs/promises";
await mkdir("public/ocr", { recursive: true });
for (const [from, to] of [
  ["tesseract.js/dist/worker.min.js", "worker.min.js"],
  ["tesseract.js/dist/worker.min.js.LICENSE.txt", "worker.min.js.LICENSE.txt"],
  ["tesseract.js-core/tesseract-core-lstm.wasm.js", "core.js"],
  [
    "@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz",
    "eng.traineddata.gz",
  ],
  ["tesseract.js-core/LICENSE", "LICENSE.txt"],
])
  await copyFile("node_modules/" + from, "public/ocr/" + to);
