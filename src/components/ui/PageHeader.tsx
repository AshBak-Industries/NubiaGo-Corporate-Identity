import React from 'react';
import { useLocation } from 'react-router-dom';
import { BrandRule } from '../brand/Logo';
import { navigation } from '@/data/navigation';

interface PageHeaderProps {
  /** Defaults to the entry matching the current route in navigation.ts. */
  code?: string;
  title: string;
  /** Defaults to the entry matching the current route in navigation.ts. */
  folder?: string;
  description: string;
  /** Optional production notes shown as chips under the title. */
  specs?: string[];
}

export function PageHeader({ code, title, folder, description, specs }: PageHeaderProps) {
  const location = useLocation();
  const fromNav = navigation.find((item) => item.path === location.pathname);
  const sectionCode = code ?? fromNav?.code;
  const sectionFolder = folder ?? fromNav?.folder;
  const chips = specs ?? ['Export PNG / PDF / SVG', 'sRGB · print CMYK notes', 'Artboard-locked'];

  return (
    <header className="mb-kit-3xl border-b border-gray-200 pb-kit-xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <BrandRule width={72} />
        {sectionCode ? (
          <p className="text-kit-eyebrow font-semibold uppercase text-gray-500">Section {sectionCode}</p>
        ) : null}
      </div>
      {sectionCode && sectionFolder ? (
        <p className="mt-5 text-kit-label font-semibold uppercase text-gray-500">
          {sectionCode} — {sectionFolder}
        </p>
      ) : null}
      <h1 className="mt-2.5 max-w-4xl text-kit-h1 font-bold text-ink">{title}</h1>
      <p className="mt-3.5 max-w-3xl text-kit-lead text-gray-700">{description}</p>
      <ul className="mt-5 flex flex-wrap gap-2">
        {chips.map((chip) => (
          <li
            key={chip}
            className="border border-gray-200 bg-gray-50 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.1em] text-gray-700"
          >
            {chip}
          </li>
        ))}
      </ul>
    </header>
  );
}

export function GroupLabel({ children, note }: { children: React.ReactNode; note?: string }) {
  return (
    <div className="mb-kit-lg">
      <div className="flex flex-wrap items-baseline gap-x-kit-sm gap-y-kit-2xs border-b border-gray-200 pb-kit-2xs">
        <h2 className="shrink-0 text-kit-label font-semibold uppercase text-brand">{children}</h2>
        {note ? <span className="min-w-0 text-kit-small leading-snug text-gray-500">{note}</span> : null}
      </div>
    </div>
  );
}

/**
 * Intro copy that belongs to the GroupLabel above it rather than to a block of
 * its own, so it needs a tighter bottom margin than the 64px block rhythm.
 */
export function Prose({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <p className={`mb-kit-lg max-w-3xl text-kit-body leading-relaxed text-gray-700 ${className}`}>{children}</p>;
}
