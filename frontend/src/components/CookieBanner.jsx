import { useState } from "react";
import { Cookie, Check, X } from "lucide-react";
import { getConsent, setConsent, initAnalytics } from "../analytics.js";

export default function CookieBanner() {
  const [visible, setVisible] = useState(() => !getConsent());

  if (!visible) return null;

  const accept = () => {
    setConsent({ analytics: true, essential: true });
    initAnalytics();
    setVisible(false);
  };

  const decline = () => {
    setConsent({ analytics: false, essential: true });
    setVisible(false);
  };

  return (
    <div
      role="dialog"
      aria-label="Cookie preferences"
      aria-describedby="cookie-banner-text"
      className="fixed inset-x-0 bottom-0 z-[70] p-4"
    >
      <div className="glass mx-auto flex max-w-3xl flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-4">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-400">
          <Cookie size={16} strokeWidth={1.5} />
        </span>
        <div className="min-w-0 flex-1">
          <p id="cookie-banner-text" className="text-sm text-zinc-200">
            We use a privacy-friendly analytics cookie to understand how the app is
            used. Essential cookies keep you signed in. You can change your choice
            anytime in the cookie policy.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            onClick={decline}
            className="inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-zinc-800 px-4 text-sm font-medium text-zinc-200 transition-colors hover:bg-zinc-900"
          >
            <X size={16} strokeWidth={1.5} />
            Decline
          </button>
          <button
            onClick={accept}
            className="inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-indigo-500 px-4 text-sm font-medium text-white transition-colors hover:bg-indigo-400"
          >
            <Check size={16} strokeWidth={1.5} />
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
