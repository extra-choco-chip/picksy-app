import React from "react";
import { rows } from "./data";
import { describe, distance, side, type Photo } from "./visual";
function draw(image: CanvasImageSource, width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, width, height);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, 0, 0, width, height);
  return ctx;
}
function features(image: CanvasImageSource) {
  return describe(draw(image, side, side).getImageData(0, 0, side, side).data);
}
const catalogue = new Map<number, ReturnType<typeof describe>>();
async function reference(id: number) {
  const cached = catalogue.get(id);
  if (cached) return cached;
  const image = new Image();
  image.src = "/" + id + ".jpg";
  await image.decode();
  const result = features(image);
  catalogue.set(id, result);
  return result;
}
async function compare(file: File): Promise<Photo> {
  if (
    !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
    file.size > 10 * 1024 * 1024
  )
    throw Error("Choose a JPG, PNG or WebP up to 10 MB.");
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw Error("Couldn’t read this photo. Try another image.");
  }
  try {
    const scale = Math.min(1, 160 / Math.max(bitmap.width, bitmap.height));
    const preview = draw(
      bitmap,
      Math.max(1, Math.round(bitmap.width * scale)),
      Math.max(1, Math.round(bitmap.height * scale)),
    ).canvas.toDataURL("image/jpeg");
    const query = features(bitmap);
    const distances: Record<number, number> = {};
    await Promise.all(
      rows.map(async (_, id) => {
        try {
          distances[id] = distance(query, await reference(id));
        } catch {
          /* Skip unavailable thumbnails. */
        }
      }),
    );
    if (!Object.keys(distances).length)
      throw Error("Couldn’t load catalogue photos. Please try again.");
    return { preview, distances };
  } finally {
    bitmap.close();
  }
}
export function PhotoPicker({
  onResult,
}: {
  onResult: (photo: Photo) => void;
}) {
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  const alive = React.useRef(false);
  React.useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  return (
    <>
      <p>
        Centre one garment in the frame. Picksy compares colour, layout and
        texture on this device.
      </p>
      <label>
        Choose a photo · JPG, PNG or WebP up to 10 MB
        <input
          type="file"
          disabled={busy}
          accept="image/jpeg,image/png,image/webp"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (!file) return;
            setBusy(true);
            setError("");
            try {
              const result = await compare(file);
              if (alive.current) onResult(result);
            } catch (err) {
              if (alive.current)
                setError(
                  err instanceof Error ? err.message : "Try another photo.",
                );
            } finally {
              if (alive.current) setBusy(false);
            }
          }}
        />
      </label>
      {busy && <p role="status">Comparing catalogue photos…</p>}
      {error && <p role="alert">{error}</p>}
    </>
  );
}
