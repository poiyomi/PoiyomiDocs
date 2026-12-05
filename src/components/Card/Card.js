import React from 'react';
import clsx from 'clsx';

// `shadow` values, from the Infima names this component used to take.
const SHADOWS = { lw: 'shadow-sm', md: 'shadow-md', tl: 'shadow-xl' };

const Card = ({
  className, // More classes for the card
  style, // Inline styles for the card
  children, // Content of the card: usually <CardHeader>, <CardImage>, <CardBody> and <CardFooter>
  shadow = 'lw', // Shadow under the card: 'lw' (low), 'md' (medium) or 'tl' (tall)
}) => {
  return (
    <div
      className={clsx(
        'flex h-full flex-col overflow-hidden rounded-2xl border border-emphasis-200 bg-surface',
        SHADOWS[shadow],
        className,
      )}
      style={style}>
      {children}
    </div>
  );
};
export default Card;
