import { useEffect } from "react";

const META_SELECTOR = 'meta[name="description"]';

export default function usePageMeta(title, description) {
  useEffect(() => {
    if (!title) return;
    const full = title.endsWith(" — Briefly") ? title : `${title} — Briefly`;
    document.title = full;

    let meta = document.querySelector(META_SELECTOR);
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "description";
      document.head.appendChild(meta);
    }
    if (description) meta.content = description;

    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.content = full;
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc && description) ogDesc.content = description;
  }, [title, description]);
}
