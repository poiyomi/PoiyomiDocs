import React from 'react';
import clsx from 'clsx';
import textClasses from './textClasses';

// Bottom of a <Card>, usually for buttons. Text options: textAlign, variant, italic, noDecoration, transform,
// breakWord, truncate, weight.
const CardFooter = ({ className, style, children, ...text }) => {
  return (
    <div className={clsx('px-6 pb-6 first:pt-6', textClasses(text), className)} style={style}>
      {children}
    </div>
  );
};
export default CardFooter;
