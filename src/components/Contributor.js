import React from 'react';

/**
 * A contributor's GitHub picture, name and role, linking to their GitHub profile.
 * Put several in a grid, like on the Contributors page (src/pages/credits.mdx).
 *
 * <Contributor github="poiyomi" name="Poiyomi" role="Creator, Shader Developer" />
 */
export default function Contributor({ github, name, role }) {
    return (
        <a
            href={`https://github.com/${github}`}
            className="group flex flex-col items-center rounded-2xl border border-emphasis-200 bg-surface p-6 text-center no-underline! shadow-sm transition duration-200 hover:-translate-y-1 hover:border-primary/50 hover:shadow-lg">
            <img
                src={`https://github.com/${github}.png`}
                alt=""
                loading="lazy"
                className="m-0 size-24 rounded-full ring-2 ring-emphasis-200 ring-offset-4 ring-offset-surface transition duration-200 group-hover:ring-primary"
            />
            <span className="mt-4 font-display text-lg font-bold text-content">{name}</span>
            <span className="mt-1 text-sm text-emphasis-700">{role}</span>
        </a>
    );
}
