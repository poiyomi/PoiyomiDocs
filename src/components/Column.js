import React from 'react';
import clsx from 'clsx';

// One column of <Columns>.
export default function Column({ children, className, style }) {
  return (
    <div className={clsx('min-w-0', className)} style={style}>
      {children}
    </div>
  );
}
