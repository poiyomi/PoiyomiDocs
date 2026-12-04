import React from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

// The look of every button lives in src/css/docusaurus/buttons.css, under Infima's class names
// (`button button--primary button--lg`...). Buttons written straight into docs use the same names and look the same.
const VARIANTS = ['primary', 'secondary', 'success', 'info', 'warning', 'danger'];
const SIZES = { sm: 'button--sm', small: 'button--sm', lg: 'button--lg', large: 'button--lg' };

/**
 * The classes of a button, for links or <button>s that can't use <Button> itself.
 * Same options as <Button>: `variant`, `size`, `outline`, `block` and `disabled`.
 */
export function buttonClasses({ variant = 'primary', size = 'md', outline = false, block = false, disabled = false } = {}) {
    return clsx(
        'button',
        `button--${VARIANTS.includes(variant) ? variant : 'primary'}`,
        SIZES[size],
        outline && 'button--outline',
        block && 'button--block',
        disabled && 'disabled',
    );
}

// Links to other apps (`vcc://`, `mailto:`...) open in place. Docusaurus' <Link> would open them in a new tab.
const isAppLink = (url) => /^(?!https?:)[a-z][a-z\d+.-]*:/i.test(url);

/**
 * A button that links somewhere.
 *
 * <Button link="/download" label="Download" />
 * <Button link="https://github.com/poiyomi" variant="secondary" size="lg" outline icon="fa-brands fa-github">GitHub</Button>
 */
const Button = ({
    size = 'md', // 'sm', 'md' or 'lg' (or 'small', 'medium', 'large')
    outline = false, // Outlined instead of filled
    variant = 'primary', // 'primary', 'secondary', 'success', 'info', 'warning' or 'danger'
    block = false, // Fill the whole width of the parent
    disabled = false,
    icon, // A Font Awesome icon shown before the text, like "fa-solid fa-download"
    className, // More classes for the button
    style, // Inline styles for the button
    link, // Where the button goes
    label, // The text of the button (or pass it as children)
    children,
}) => {
    const classes = clsx(buttonClasses({ variant, size, outline, block, disabled }), className);
    const content = (
        <>
            {icon && <FontAwesomeIcon icon={icon} />}
            {label ?? children}
        </>
    );

    if (disabled || !link) {
        return (
            <span className={classes} style={style} aria-disabled={disabled || undefined}>
                {content}
            </span>
        );
    }
    if (isAppLink(link)) {
        return (
            <a className={classes} style={style} href={link}>
                {content}
            </a>
        );
    }
    return (
        <Link className={classes} style={style} to={link}>
            {content}
        </Link>
    );
};

export default Button;
