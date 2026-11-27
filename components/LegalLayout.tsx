import React from "react";

export interface TocSection {
  id: string;
  title: string;
}

export function LegalLayout({
  eyebrow,
  title,
  lastUpdated,
  sections,
  children,
}: {
  eyebrow: string;
  title: string;
  lastUpdated: string;
  sections: TocSection[];
  children: React.ReactNode;
}) {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Sticky Table of Contents on Desktop */}
        <aside className="lg:col-span-4 lg:sticky lg:top-28 p-6 rounded-2xl bg-beige/70 border border-sand space-y-4">
          <p className="text-[11px] uppercase tracking-[0.12em] text-caramel font-medium">
            On this page
          </p>
          <nav aria-label="Table of contents">
            <ul className="space-y-2.5 text-sm">
              {sections.map((sec) => (
                <li key={sec.id}>
                  <a
                    href={`#${sec.id}`}
                    className="text-brown hover:text-espresso transition-colors block"
                  >
                    {sec.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        {/* Narrow Readable Column (~760px) */}
        <article className="lg:col-span-8 max-w-[760px] space-y-8">
          <header className="pb-6 border-b border-sand space-y-2">
            <p className="text-xs uppercase tracking-[0.12em] text-caramel font-medium">
              {eyebrow}
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-medium text-espresso">{title}</h1>
            <p className="text-xs text-brown">Last updated: {lastUpdated}</p>
          </header>

          <div className="space-y-8 text-sm sm:text-base text-brown leading-relaxed">
            {children}
          </div>
        </article>
      </div>
    </div>
  );
}

