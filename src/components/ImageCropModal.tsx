"use client";

import { useState } from "react";
import { Crop, X, Check } from "lucide-react";
import { MediaAsset } from "@/types/portfolio";

interface ImageCropModalProps {
  asset: MediaAsset | null;
  onClose: () => void;
  onCropped: (newAssetList: MediaAsset[]) => void;
}

export function ImageCropModal({ asset, onClose, onCropped }: ImageCropModalProps) {
  const [ratio, setRatio] = useState<"1:1" | "4:3" | "16:9">("1:1");
  const [focusY, setFocusY] = useState<number>(25);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  if (!asset) return null;

  const handleSaveCrop = async () => {
    setSaving(true);
    setError("");
    try {
      const img = new Image();
      img.crossOrigin = "anonymous";
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("Image load failed"));
        img.src = asset.url;
      });

      const targetAspect = ratio === "1:1" ? 1 : ratio === "4:3" ? 4 / 3 : 16 / 9;
      const srcAspect = img.width / img.height;

      let sx = 0;
      let sy = 0;
      let sw = img.width;
      let sh = img.height;

      if (srcAspect > targetAspect) {
        sw = img.height * targetAspect;
        sx = (img.width - sw) / 2;
      } else {
        sh = img.width / targetAspect;
        sy = ((img.height - sh) * focusY) / 100;
      }

      const canvas = document.createElement("canvas");
      const outW = Math.min(1200, Math.round(sw));
      const outH = Math.round(outW / targetAspect);
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable");

      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.92)
      );
      if (!blob) throw new Error("Failed to encode image");

      const formData = new FormData();
      formData.append("files", blob, `cropped-${asset.fileName.replace(/\.[^.]+$/, "")}.jpg`);
      formData.append("category", asset.category);
      formData.append("caption", `${asset.caption || asset.fileName} (${ratio} crop)`);
      formData.append("alt", asset.alt || asset.fileName);

      const res = await fetch("/api/media", { method: "POST", body: formData });
      const data = (await res.json()) as { mediaLibrary?: MediaAsset[]; error?: string };
      if (!res.ok || !data.mediaLibrary) {
        throw new Error(data.error || "Failed to save cropped image");
      }
      onCropped(data.mediaLibrary);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Crop failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="card-surface w-full max-w-lg p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Crop className="w-4 h-4 text-[var(--accent)]" />
            <h3 className="font-heading text-lg font-semibold">Crop & Frame Image</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg border border-[var(--border)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex gap-2">
          {(["1:1", "4:3", "16:9"] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRatio(r)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono-tech border ${
                ratio === r
                  ? "bg-[var(--accent)] text-[var(--accent-contrast)] border-transparent font-semibold"
                  : "border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)]"
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        <div
          className={`w-full overflow-hidden rounded-xl border border-[var(--border)] bg-black ${
            ratio === "1:1" ? "aspect-square max-h-72 mx-auto" : ratio === "4:3" ? "aspect-[4/3]" : "aspect-video"
          }`}
        >
          <img
            src={asset.url}
            alt={asset.alt}
            className="w-full h-full object-cover"
            style={{ objectPosition: `50% ${focusY}%` }}
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-mono-tech text-[var(--text-secondary)]">
            VERTICAL CROP POSITION ({focusY}%)
          </label>
          <input
            type="range"
            min={0}
            max={100}
            value={focusY}
            onChange={(e) => setFocusY(Number(e.target.value))}
            className="w-full accent-[#B6F36B]"
          />
        </div>

        {error && <p className="text-xs text-red-400">{error}</p>}

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[var(--border)] px-4 py-2 text-xs"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSaveCrop}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] px-4 py-2 text-xs font-semibold"
          >
            <Check className="w-3.5 h-3.5" />
            {saving ? "Saving..." : "Save Cropped Copy"}
          </button>
        </div>
      </div>
    </div>
  );
}
