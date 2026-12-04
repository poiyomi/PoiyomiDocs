import clsx from 'clsx';

// Text options shared by <CardHeader>, <CardBody> and <CardFooter>, turned into Tailwind classes.
// Written out in full so Tailwind can find them.
const ALIGN = { left: 'text-left', center: 'text-center', right: 'text-right', justify: 'text-justify' };
const COLOR = {
  primary: 'text-primary',
  secondary: 'text-emphasis-700',
  success: 'text-emerald-700 dark:text-emerald-400',
  info: 'text-sky-700 dark:text-sky-300',
  warning: 'text-amber-700 dark:text-amber-300',
  danger: 'text-red-700 dark:text-red-400',
};
const TRANSFORM = { uppercase: 'uppercase', lowercase: 'lowercase', capitalize: 'capitalize' };
const WEIGHT = { light: 'font-light', normal: 'font-normal', semibold: 'font-semibold', bold: 'font-bold' };

export default function textClasses({ textAlign, variant, italic, noDecoration, transform, breakWord, truncate, weight }) {
  return clsx(
    ALIGN[textAlign],
    COLOR[variant],
    TRANSFORM[transform],
    WEIGHT[weight],
    italic && 'italic',
    noDecoration && 'no-underline',
    breakWord && 'break-words',
    truncate && 'truncate',
  );
}
