import React from "react";
import { suggest } from "./receipt";
import type { Wish } from "./wishlist";

export function Screenshot({
  apply,
}: {
  apply: (patch: Partial<Wish>) => void;
}) {
  const [busy, setBusy] = React.useState(false);
  const [message, setMessage] = React.useState("");
  const [options, setOptions] = React.useState<ReturnType<typeof suggest>>();
  const job = React.useRef<AbortController | null>(null);
  React.useEffect(() => () => job.current?.abort(), []);
  async function read(file: File) {
    setOptions(undefined);
    if (
      file.size > 10 * 1024 * 1024 ||
      !["image/png", "image/jpeg", "image/webp"].includes(file.type)
    ) {
      setMessage("Choose a PNG, JPG or WebP up to 10 MB.");
      return;
    }
    const controller = new AbortController();
    job.current = controller;
    const signal = controller.signal;
    setBusy(true);
    setMessage("Reading on this device…");
    let worker: import("tesseract.js").Worker | undefined;
    try {
      const image = await createImageBitmap(file);
      const pixels = image.width * image.height;
      image.close();
      if (pixels > 16000000) {
        setMessage("Crop to the product details and try again.");
        return;
      }
      const { createWorker, PSM } = await import("tesseract.js");
      if (signal.aborted) return;
      worker = await createWorker("eng", 1, {
        workerPath: "/ocr/worker.min.js",
        corePath: "/ocr/core.js",
        langPath: "/ocr",
        workerBlobURL: false,
        cacheMethod: "none",
        errorHandler: () => {},
      });
      if (signal.aborted) return;
      signal.addEventListener("abort", () => void worker?.terminate(), {
        once: true,
      });
      await worker.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_BLOCK });
      const { data } = await worker.recognize(file);
      if (signal.aborted) return;
      const result = suggest(data.text);
      setOptions(result);
      if (
        !result.title &&
        !result.brand &&
        !result.uncertain.length &&
        !result.prices.length &&
        !result.sizes.length
      ) {
        setMessage(
          "No details recognised. Crop closer or enter the details below.",
        );
        return;
      }
      apply({
        size: "",
        title: result.title,
        brand: result.brand,
        price:
          !result.uncertain.length && result.prices.length === 1
            ? result.prices[0]
            : "",
      });
      setMessage(
        "Review the details before saving. Size labels don’t guarantee stock.",
      );
    } catch {
      if (!signal.aborted)
        setMessage(
          "Couldn’t read this image. Try a clearer crop or enter details manually.",
        );
    } finally {
      if (!signal.aborted) {
        setBusy(false);
        job.current = null;
        void worker?.terminate();
      } else if (worker) void worker.terminate();
    }
  }
  return (
    <div className="scan">
      <label>
        Import screenshot
        <input
          type="file"
          disabled={busy}
          accept="image/png,image/jpeg,image/webp"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) void read(file);
          }}
        />
      </label>
      <small>
        Crop to English product details. The screenshot stays on this device and
        is discarded after reading.
      </small>
      {message && <p role="status">{message}</p>}
      {busy && (
        <button
          type="button"
          onClick={() => {
            job.current?.abort();
            setBusy(false);
            setMessage("Scan cancelled.");
          }}
        >
          Cancel scan
        </button>
      )}
      {options && options.prices.length + options.uncertain.length > 1 && (
        <div className="flex">
          Choose price{" "}
          {options.prices.map((p) => (
            <button
              type="button"
              className="pill"
              key={p}
              onClick={() => apply({ price: p })}
            >
              ₹{p}
            </button>
          ))}
        </div>
      )}
      {!!options?.uncertain.length && (
        <div className="flex">
          Currency unclear. Only select if the original shows rupees.
          {options.uncertain.map((p) => (
            <button
              type="button"
              className="pill"
              key={p}
              onClick={() => apply({ price: p })}
            >
              Use ₹{p}
            </button>
          ))}
        </div>
      )}
      {!!options?.sizes.length && (
        <div className="flex">
          Choose size{" "}
          {options.sizes.map((s) => (
            <button
              type="button"
              className="pill"
              key={s}
              onClick={() => apply({ size: s })}
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
