import React from 'react';
import clsx from 'clsx';
import textClasses from './textClasses';

// Main text of a <Card>. It grows to fill the card, so footers line up across a row of cards.
// Text options: textAlign, variant, italic, noDecoration, transform, breakWord, truncate, weight.
const CardBody = ({ className, style, children, ...text }) => {
  return (
    <div
      className={clsx('grow px-6 py-4 first:pt-6 last:pb-6 [&>:last-child]:mb-0', textClasses(text), className)}
      style={style}>
      {children}
    </div>
  );
};
export default CardBody;
