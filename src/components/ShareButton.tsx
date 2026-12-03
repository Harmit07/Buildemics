"use client";

import { useState } from "react";
import { Share2, Check } from "lucide-react";

interface ShareButtonProps {
  title: string;
  text: string;
  url: string;
}

export function ShareButton({ title, text, url }: ShareButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    const absoluteUrl =
      url.startsWith("http") || typeof window === "undefined"
        ? url
        : `${window.location.origin}${url}`;

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, text, url: absoluteUrl });
        return;
      } catch {
        // User cancelled or share unsupported; fall back to clipboard copy
      }
    }

    try {
      await navigator.clipboard.writeText(absoluteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback prompt if clipboard API blocked
      window.prompt("Copy profile link:", absoluteUrl);
    }
  }

  return (
    <div className="inline-flex items-center">
      <button
        type="button"
        onClick={handleShare}
        className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-ink shadow-xs hover:border-spark/40 hover:bg-lavender transition-colors cursor-pointer"
      >
        {copied ? (
          <>
            <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            <span>Link copied</span>
          </>
        ) : (
          <>
            <Share2 className="h-4 w-4 text-spark" aria-hidden="true" />
            <span>Share profile</span>
          </>
        )}
      </button>
      <span className="visually-hidden" aria-live="polite">
        {copied ? "Profile link copied to clipboard." : ""}
      </span>
    </div>
  );
}
