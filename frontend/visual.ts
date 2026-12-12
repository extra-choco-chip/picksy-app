export type Photo = { preview: string; distances: Record<number, number> };
export const side = 32;
// Weight the middle of an outfit more heavily than its background.
export function describe(data: Uint8ClampedArray) {
  if (data.length !== side * side * 4) throw Error("Expected a 32×32 image");
  const palette = Array(64).fill(0) as number[],
    layout = Array(48).fill(0) as number[];
  let edges = 0,
    total = 0;
  for (let y = 0; y < side; y++)
    for (let x = 0; x < side; x++) {
      const i = (y * side + x) * 4;
      const w = x >= 8 && x < 24 && y >= 4 && y < 28 ? 3 : 1;
      total += w;
      palette[
        (data[i] >> 6) * 16 + (data[i + 1] >> 6) * 4 + (data[i + 2] >> 6)
      ] += w;
      for (let c = 0; c < 3; c++) {
        layout[((y >> 3) * 4 + (x >> 3)) * 3 + c] += data[i + c] / (64 * 255);
        if (x) edges += w * Math.abs(data[i + c] - data[i + c - 4]);
        if (y) edges += w * Math.abs(data[i + c] - data[i + c - side * 4]);
      }
    }
  return {
    palette: palette.map((v) => v / total),
    layout,
    texture: edges / (total * 6 * 255),
  };
}
type Features = ReturnType<typeof describe>;
const delta = (a: number[], b: number[]) =>
  a.reduce((sum, v, i) => sum + Math.abs(v - b[i]), 0);
export function distance(a: Features, b: Features) {
  return (
    (0.35 * delta(a.palette, b.palette)) / 2 +
    (0.5 * delta(a.layout, b.layout)) / 48 +
    0.15 * Math.abs(a.texture - b.texture)
  );
}
export function rankPhoto<T extends { p: { id: number } }>(
  items: T[],
  photo: Photo,
) {
  const d = (item: T) => photo.distances[item.p.id];
  return items
    .filter((item) => Number.isFinite(d(item)))
    .sort((a, b) => d(a) - d(b));
}
