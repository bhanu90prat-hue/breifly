import { SITE } from "../../config.js";

function Section({ heading, level, body, items }) {
  const Tag = level;
  return (
    <section className="mt-8">
      <Tag className={Tag === "h2" ? "text-base font-medium tracking-tight text-zinc-100" : "text-sm font-medium text-zinc-200"}>
        {heading}
      </Tag>
      {body?.map((paragraph, i) => (
        <p key={i} className="mt-2 text-sm leading-relaxed text-zinc-400">
          {paragraph}
        </p>
      ))}
      {items?.length > 0 && (
        <ul className="mt-2 space-y-1.5 pl-1">
          {items.map((item, i) => (
            <li key={i} className="flex gap-2 text-sm leading-relaxed text-zinc-400">
              <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-indigo-500/70" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function LegalPage({ title, intro, updated, sections }) {
  return (
    <article>
      <h1 className="text-lg font-medium tracking-tight text-zinc-100">{title}</h1>
      <p className="mt-1 text-xs text-zinc-500">Last updated: {updated}</p>
      <p className="mt-4 text-sm leading-relaxed text-zinc-400">{intro}</p>
      <p className="mt-2 text-sm leading-relaxed text-zinc-400">
        Questions or requests? Email us at {SITE.email}.
      </p>

      {sections.map((section, i) => (
        <Section key={i} {...section} />
      ))}
    </article>
  );
}
