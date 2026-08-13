// Central place for site-wide configuration.
// Replace the placeholder values with your real ones:
//   GA4_ID            - your Google Analytics 4 Measurement ID (G-XXXXXXX)
//   CONTACT_EMAIL     - the address you want the contact form to notify
//   SITE_URL          - your production domain (no trailing slash)
// Alternatively provide them via Vite env vars (VITE_GA4_ID, VITE_CONTACT_EMAIL)
// or Vercel env vars (GA4_ID, CONTACT_EMAIL) so they stay out of source control.

const SITE_URL = (import.meta.env.VITE_SITE_URL || "https://workspace-zeta-black.vercel.app").replace(/\/$/, "");

export const SITE = {
  name: "Briefly",
  url: SITE_URL,
  description:
    "Briefly turns meeting transcripts into tracked action items so nothing falls through the cracks.",
  email: import.meta.env.VITE_CONTACT_EMAIL || "pratbhanu@gmail.com",
};

export const GA4_ID = import.meta.env.VITE_GA4_ID || "";

export const CONSENT_KEY = "briefly-consent";
export const CONSENT_VERSION = 1;
