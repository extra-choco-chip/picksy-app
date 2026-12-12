import test from "node:test";
import assert from "node:assert/strict";
import { describe, side, distance, rankPhoto } from "./visual.ts";
function sample(pixel) {
  const data = new Uint8ClampedArray(side * side * 4);
  for (let i = 0; i < side * side; i++)
    data.set([...pixel(i % side, Math.floor(i / side)), 255], i * 4);
  return describe(data);
}
test("similar colours outrank distant ones", () => {
  const red = sample(() => [210, 32, 42]);
  assert.equal(distance(red, red), 0);
  assert.ok(
    distance(
      red,
      sample(() => [212, 30, 43]),
    ) <
      distance(
        red,
        sample(() => [20, 35, 210]),
      ),
  );
  assert.throws(() => describe(new Uint8ClampedArray(4)));
});
test("layout and texture distinguish equal palettes", () => {
  const split = sample((x) => (x < 16 ? [255, 255, 255] : [0, 0, 0]));
  const reverse = sample((x) => (x >= 16 ? [255, 255, 255] : [0, 0, 0]));
  const stripes = sample((x) => (x % 2 ? [255, 255, 255] : [0, 0, 0]));
  assert.deepEqual(split.palette, reverse.palette);
  assert.ok(distance(split, reverse) > 0);
  assert.ok(stripes.texture > split.texture);
});
test("visual ranking respects filters, skips unavailable images and preserves ties", () => {
  const items = [4, 3, 2, 1].map((id) => ({ p: { id } }));
  const ranked = rankPhoto(items, {
    preview: "",
    distances: { 0: 0, 4: 0.4, 2: 0.1, 1: 0.1 },
  });
  assert.deepEqual(
    ranked.map((x) => x.p.id),
    [2, 1, 4],
  );
  assert.equal(items[0].p.id, 4);
});
