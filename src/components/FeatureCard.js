import React from 'react';
import clsx from 'clsx';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

/**
 * A card with an icon, a title and a short Markdown list. Used for the feature highlights on the homepage.
 *
 * <FeatureCard title="PBR Features" icon="fa-solid fa-gem">
 *
 * - Reflections & Specular, for metallics and reflective surfaces.
 *
 * </FeatureCard>
 */
export default function FeatureCard({ title, icon, className, children }) {
    return (
        <div
            className={clsx(
                'group flex flex-col rounded-2xl border border-emphasis-200 bg-surface p-6 shadow-sm',
                'transition duration-200 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-lg',
                className,
            )}>
            {icon && (
                <div
                    aria-hidden="true"
                    className="mb-4 grid size-11 place-items-center rounded-xl bg-primary/10 text-xl text-primary ring-1 ring-primary/25 transition duration-200 group-hover:bg-primary group-hover:text-on-primary">
                    <FontAwesomeIcon icon={icon} />
                </div>
            )}
            <h3 className="mb-3 font-display text-lg">{title}</h3>
            {/* The list's own bullets, in the primary color.
                DEV NOTE: not dots drawn with ::before. Absolutely positioned dots in the homepage's CSS columns
                (the masonry) rendered stretched or doubled in Chrome; the browser's own bullets flow with the text. */}
            <div
                className={clsx(
                    'text-sm text-emphasis-800 [&>:last-child]:mb-0',
                    '[&_ul]:m-0 [&_ul]:list-disc [&_ul]:pl-4 [&_li+li]:mt-2 [&_li]:pl-1 [&_li]:marker:text-primary',
                )}>
                {children}
            </div>
        </div>
    );
}
