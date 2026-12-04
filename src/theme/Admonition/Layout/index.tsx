/// <reference types="@docusaurus/theme-classic" />
import React, {type ReactNode} from 'react';
import clsx from 'clsx';
import {ThemeClassNames} from '@docusaurus/theme-common';
import type {Props} from '@theme/Admonition/Layout';

// Swizzled (ejected) from @docusaurus/theme-classic: the box around every admonition (:::note, :::tip, :::info,
// :::warning, :::danger and :::caution), styled with Tailwind instead of Infima's alerts.
// DEV NOTE: Docusaurus still passes Infima's `alert alert--*` classes in `className`. They're dropped below, so
// Infima's alert styles don't mix in. Any other class (from `:::tip[Title]{.my-class}` and the like) is kept.

type TypeStyle = {box: string; heading: string};

// Written out in full so Tailwind can find them.
const NOTE: TypeStyle = {
  box: 'border-emphasis-300 bg-emphasis-1000/[0.03]',
  heading: 'text-emphasis-800',
};
const WARNING: TypeStyle = {
  box: 'border-amber-500/40 bg-amber-400/10',
  heading: 'text-amber-700 dark:text-amber-300',
};
const TYPES: Record<string, TypeStyle> = {
  note: NOTE,
  tip: {
    box: 'border-emerald-500/30 bg-emerald-500/10',
    heading: 'text-emerald-700 dark:text-emerald-400',
  },
  info: {
    box: 'border-sky-500/30 bg-sky-500/10',
    heading: 'text-sky-700 dark:text-sky-300',
  },
  warning: WARNING,
  caution: WARNING,
  danger: {
    box: 'border-red-500/30 bg-red-500/10',
    heading: 'text-red-700 dark:text-red-400',
  },
};

const withoutInfimaAlert = (className?: string) =>
  className?.split(/\s+/).filter((name) => name !== 'alert' && !name.startsWith('alert--'));

export default function AdmonitionLayout({type, icon, title, children, className, id}: Props): ReactNode {
  const style = TYPES[type] ?? NOTE;
  return (
    <div
      id={id}
      className={clsx(
        ThemeClassNames.common.admonition,
        ThemeClassNames.common.admonitionType(type),
        'mb-6 rounded-xl border px-5 py-4 text-content',
        style.box,
        withoutInfimaAlert(className),
      )}>
      {(title || icon) && (
        <div
          className={clsx(
            'mb-2 flex items-center gap-2 font-display text-sm font-bold tracking-wide uppercase last:mb-0 [&_code]:normal-case',
            style.heading,
          )}>
          <span className="inline-flex shrink-0 [&_svg]:size-5 [&_svg]:fill-current">{icon}</span>
          {title}
        </div>
      )}
      {children && <div className="[&>:last-child]:mb-0">{children}</div>}
    </div>
  );
}
