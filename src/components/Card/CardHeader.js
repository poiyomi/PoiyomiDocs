import React from 'react';
import clsx from 'clsx';
import textClasses from './textClasses';

// Top of a <Card>. Text options: textAlign, variant, italic, noDecoration, transform, breakWord, truncate, weight.
const CardHeader = ({ className, style, children, ...text }) => {
  return (
    <div className={clsx('px-6 pt-6 [&>:is(h1,h2,h3,h4)]:mb-0', textClasses(text), className)} style={style}>
      {children}
    </div>
  );
};
export default CardHeader;
