import React from 'react';
import clsx from 'clsx';

// Puts each <Column> side by side, all the same width. On phones they stack.
// `className` adds Tailwind classes, e.g. className="gap-10" or className="lg:grid-cols-[2fr_1fr]".
export default function Columns({ children, className, style }) {
  return (
    <div className={clsx('my-6 grid gap-6 md:auto-cols-fr md:grid-flow-col', className)} style={style}>
      {children}
    </div>
  );
}
