"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { X, Download, Copy, Check, QrCode } from "lucide-react";

interface QrShareModalProps {
  open: boolean;
  onClose: () => void;
  url: string;
  ownerName: string;
}

export function QrShareModal({ open, onClose, url, ownerName }: QrShareModalProps) {
  const [dataUrl, setDataUrl] = useState<string>("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open || !url) return;
    QRCode.toDataURL(url, {
      width: 320,
      margin: 2,
      color: {
        dark: "#0B0D10",
        light: "#FFFFFF",
      },
    })
      .then(setDataUrl)
      .catch(() => setDataUrl(""));
  }, [open, url]);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio QR Code"
      onClick={onClose}
    >
      <div
        className="card-surface w-full max-w-sm p-6 space-y-5 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <QrCode className="w-5 h-5 text-[var(--accent)]" />
            <h3 className="font-heading text-lg font-semibold">Recruiter Quick Access</h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Close QR modal"
            className="p-1.5 rounded-lg border border-[var(--border)] hover:border-[var(--accent)] transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-[var(--text-secondary)]">
          Scan to open {ownerName}&apos;s portfolio, projects, and downloadable resume directly on
          mobile.
        </p>

        <div className="bg-white rounded-2xl p-4 flex items-center justify-center">
          {dataUrl ? (
            <img src={dataUrl} alt={`QR Code for ${ownerName} portfolio`} className="w-56 h-56" />
          ) : (
            <div className="w-56 h-56 flex items-center justify-center text-xs text-slate-500">
              Generating QR...
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2">
          <span className="text-xs font-mono-tech truncate flex-1 text-[var(--text-secondary)]">
            {url}
          </span>
          <button
            onClick={handleCopy}
            className="text-xs font-medium text-[var(--accent)] inline-flex items-center gap-1 shrink-0"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>

        {dataUrl && (
          <a
            href={dataUrl}
            download="Nandakumar-Reddy-Portfolio-QR.png"
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] hover:opacity-90 transition"
          >
            <Download className="w-4 h-4" />
            Download QR Code (PNG)
          </a>
        )}
      </div>
    </div>
  );
}
