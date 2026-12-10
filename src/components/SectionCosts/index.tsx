import React, { useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import data from './data.json';

type Section = {
    id: string;
    label: string;
    /** What was set up in the section for the measurement. */
    use: string;
    group: string;
    /** Added GPU time as a fraction of the base material's frame time. */
    pct: number;
    /** Added GPU time in microseconds per frame of the test scene. */
    us: number;
    /** Pixel shader instructions added to the locked shader. */
    instr: number | null;
    /** Vertex shader instructions added to the locked shader. */
    vinstr: number | null;
    doc?: string | null;
};

const SECTIONS = data.sections as Section[];
const GROUPS = data.groups as string[];

type Sort = 'cost' | 'inspector';
type Scale = 'full' | 'zoom';

// The zoomed scale ends here; longer bars are cut off and marked.
const ZOOM_MAX = 1;

function formatPct(pct: number): string {
    const v = pct * 100;
    if (v < 0.5) return '<1%';
    return `+${v >= 10 ? Math.round(v) : v.toFixed(1)}%`;
}

function formatUs(us: number): string {
    if (us < 1) return '<1 µs';
    return us >= 1000 ? `${(us / 1000).toFixed(2)} ms` : `${Math.round(us)} µs`;
}

function formatInstr(n: number | null): string | null {
    if (n === null || n === 0) return null;
    return n > 0 ? `+${n}` : `${n}`;
}

// Round the axis up to a tick step that gives at most four gridlines after zero.
function axisFor(max: number): { max: number; ticks: number[] } {
    const steps = [0.05, 0.1, 0.2, 0.25, 0.5, 1, 2, 2.5, 5, 10];
    const step = steps.find((s) => max / s <= 4) ?? 10;
    const top = Math.max(step, Math.ceil(max / step - 1e-9) * step);
    const ticks: number[] = [];
    for (let t = 0; t <= top + 1e-9; t += step) ticks.push(t);
    return { max: top, ticks };
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
    return (
        <button
            type="button"
            aria-pressed={active}
            onClick={onClick}
            className={clsx(
                'cursor-pointer rounded-full border px-3 py-1 text-sm font-medium transition-colors',
                active
                    ? 'border-primary bg-primary text-on-primary'
                    : 'border-emphasis-300 bg-surface text-content hover:border-primary',
            )}
        >
            {children}
        </button>
    );
}

function Segmented<T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: [T, string][]; label: string }) {
    return (
        <div role="group" aria-label={label} className="flex overflow-hidden rounded-md border border-emphasis-300 text-sm">
            {options.map(([key, text]) => (
                <button
                    key={key}
                    type="button"
                    aria-pressed={value === key}
                    onClick={() => onChange(key)}
                    className={clsx(
                        'cursor-pointer border-0 px-3 py-1.5 font-medium transition-colors',
                        value === key ? 'bg-primary text-on-primary' : 'bg-surface text-content hover:bg-emphasis-200',
                    )}
                >
                    {text}
                </button>
            ))}
        </div>
    );
}

const ROW_GRID = 'grid grid-cols-[2rem_1fr_auto] items-center gap-x-3 @3xl:grid-cols-[2rem_17rem_1fr_7.5rem]';

export default function SectionCosts() {
    const [group, setGroup] = useState<string>('All');
    const [sort, setSort] = useState<Sort>('cost');
    const [scale, setScale] = useState<Scale>('full');
    const [query, setQuery] = useState('');
    const [hover, setHover] = useState<{ id: string; x: number; y: number; up: boolean } | null>(null);
    const wrap = useRef<HTMLDivElement>(null);
    const thumbs = useBaseUrl('/img/general/performance/');

    const rows = useMemo(() => {
        const q = query.trim().toLowerCase();
        const list = SECTIONS.filter(
            (s) => (group === 'All' || s.group === group) && (!q || s.label.toLowerCase().includes(q) || s.use.toLowerCase().includes(q)),
        );
        if (sort === 'cost') return [...list].sort((a, b) => b.pct - a.pct);
        return list;
    }, [group, sort, query]);

    const dataMax = Math.max(0.05, ...rows.map((r) => r.pct));
    const axis = useMemo(() => axisFor(scale === 'zoom' ? Math.min(dataMax, ZOOM_MAX) : dataMax), [dataMax, scale]);
    const hovered = hover ? SECTIONS.find((s) => s.id === hover.id) : undefined;

    const place = (id: string, e: React.MouseEvent | React.FocusEvent) => {
        const box = wrap.current?.getBoundingClientRect();
        if (!box) return;
        if ('clientX' in e) {
            setHover({ id, x: e.clientX - box.left, y: e.clientY - box.top, up: e.clientY > window.innerHeight - 190 });
        } else {
            const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
            setHover({ id, x: r.left - box.left + 40, y: r.bottom - box.top - 12, up: r.bottom > window.innerHeight - 190 });
        }
    };

    return (
        <div ref={wrap} className="@container relative my-6">
            <div className="mb-3 flex flex-wrap items-center gap-2">
                {['All', ...GROUPS].map((g) => (
                    <Chip key={g} active={group === g} onClick={() => setGroup(g)}>
                        {g}
                    </Chip>
                ))}
            </div>
            <div className="mb-4 flex flex-wrap items-center gap-3">
                <Segmented
                    label="Order"
                    value={sort}
                    onChange={setSort}
                    options={[
                        ['cost', 'Most expensive first'],
                        ['inspector', 'Inspector order'],
                    ]}
                />
                {dataMax > ZOOM_MAX && (
                    <Segmented
                        label="Scale"
                        value={scale}
                        onChange={setScale}
                        options={[
                            ['full', 'Full scale'],
                            ['zoom', 'Zoom in'],
                        ]}
                    />
                )}
                <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Find a section"
                    aria-label="Find a section"
                    className="min-w-40 flex-1 rounded-md border border-emphasis-300 bg-surface px-3 py-1.5 text-sm text-content @3xl:max-w-56"
                />
                <span className="text-sm text-content-secondary">
                    {rows.length} of {SECTIONS.length}
                </span>
            </div>

            <div className="rounded-lg border border-emphasis-200 bg-surface p-2 @3xl:p-4">
                <div className={clsx(ROW_GRID, 'hidden px-2 @3xl:grid')} aria-hidden="true">
                    <div />
                    <div className="text-xs text-content-secondary">Section</div>
                    <div className="relative h-5 text-xs text-content-secondary">
                        {axis.ticks.map((t, i) => (
                            <span
                                key={t}
                                className={clsx('absolute top-0', i === 0 ? '' : i === axis.ticks.length - 1 ? '-translate-x-full' : '-translate-x-1/2')}
                                style={{ left: `${(t / axis.max) * 100}%` }}
                            >
                                {t === 0 ? 'Base' : `+${Math.round(t * 100)}%`}
                            </span>
                        ))}
                    </div>
                    <div className="text-right text-xs text-content-secondary">Added cost</div>
                </div>

                <ul className="m-0 list-none p-0">
                    {rows.map((s) => {
                        const clipped = s.pct > axis.max + 1e-9;
                        const width = Math.max(0, Math.min(1, s.pct / axis.max)) * 100;
                        return (
                            <li
                                key={s.id}
                                tabIndex={0}
                                onMouseMove={(e) => place(s.id, e)}
                                onMouseLeave={() => setHover(null)}
                                onFocus={(e) => place(s.id, e)}
                                onBlur={() => setHover(null)}
                                aria-label={`${s.label}: ${formatPct(s.pct)} over the base material, ${formatUs(s.us)}. ${s.use}`}
                                className={clsx(
                                    ROW_GRID,
                                    'm-0 rounded-md px-2 py-1.5 outline-none focus-visible:ring-2 focus-visible:ring-primary',
                                    hover?.id === s.id && 'bg-emphasis-100',
                                )}
                            >
                                <img
                                    src={`${thumbs}${s.id}.webp`}
                                    alt=""
                                    width={32}
                                    height={32}
                                    loading="lazy"
                                    className="size-8 rounded-full bg-emphasis-200"
                                />
                                <div className="min-w-0">
                                    <div className="truncate text-sm font-semibold">
                                        {s.doc ? (
                                            <Link to={s.doc} className="no-underline hover:underline">
                                                {s.label}
                                            </Link>
                                        ) : (
                                            <span className="text-content">{s.label}</span>
                                        )}
                                    </div>
                                    {s.use !== 'Default settings' && <div className="text-xs leading-snug text-content-secondary">{s.use}</div>}
                                </div>
                                <div className="relative order-4 col-span-3 mt-1.5 h-4 @3xl:order-none @3xl:col-span-1 @3xl:mt-0">
                                    {axis.ticks.map((t) => (
                                        <span
                                            key={t}
                                            aria-hidden="true"
                                            className="absolute -top-2 -bottom-2 w-px bg-emphasis-200"
                                            style={{ left: `${(t / axis.max) * 100}%` }}
                                        />
                                    ))}
                                    <span
                                        className={clsx('absolute top-0.5 bottom-0.5 left-0 min-w-0.5 bg-primary', !clipped && 'rounded-r')}
                                        style={{
                                            width: `${width}%`,
                                            // A bar longer than the zoomed scale fades out at the end instead of stopping.
                                            maskImage: clipped ? 'linear-gradient(to right, #000 calc(100% - 2.5rem), transparent)' : undefined,
                                        }}
                                    />
                                </div>
                                <div className="text-right whitespace-nowrap tabular-nums">
                                    <span className="text-sm font-semibold text-content">{formatPct(s.pct)}</span>
                                    <span className="ml-2 inline-block min-w-12 text-xs text-content-secondary">{formatUs(s.us)}</span>
                                </div>
                            </li>
                        );
                    })}
                    {rows.length === 0 && <li className="px-2 py-4 text-sm text-content-secondary">No section matches.</li>}
                </ul>
            </div>

            {hovered && hover && (
                <div
                    role="tooltip"
                    className="pointer-events-none absolute z-10 flex w-80 gap-3 rounded-md border border-emphasis-300 bg-page p-3 text-sm shadow-lg"
                    style={{
                        left: Math.max(0, Math.min(hover.x + 16, (wrap.current?.clientWidth ?? 640) - 328)),
                        top: hover.up ? hover.y - 14 : hover.y + 18,
                        transform: hover.up ? 'translateY(-100%)' : undefined,
                    }}
                >
                    <img src={`${thumbs}${hovered.id}.webp`} alt="" width={72} height={72} className="size-18 shrink-0 rounded-full bg-emphasis-200" />
                    <div className="min-w-0 flex-1">
                        <div className="font-semibold text-content">{hovered.label}</div>
                        <div className="mb-2 text-xs leading-snug text-content-secondary">{hovered.use}</div>
                        <dl className="m-0 grid grid-cols-[1fr_auto] gap-x-3 gap-y-0.5 text-xs tabular-nums">
                            <dt className="text-content-secondary">Over the base material</dt>
                            <dd className="m-0 text-right font-semibold text-content">{formatPct(hovered.pct)}</dd>
                            <dt className="text-content-secondary">Added GPU time</dt>
                            <dd className="m-0 text-right text-content">{formatUs(hovered.us)}</dd>
                            {formatInstr(hovered.instr) && (
                                <>
                                    <dt className="text-content-secondary">Pixel shader instructions</dt>
                                    <dd className="m-0 text-right text-content">{formatInstr(hovered.instr)}</dd>
                                </>
                            )}
                            {formatInstr(hovered.vinstr) && (
                                <>
                                    <dt className="text-content-secondary">Vertex shader instructions</dt>
                                    <dd className="m-0 text-right text-content">{formatInstr(hovered.vinstr)}</dd>
                                </>
                            )}
                        </dl>
                    </div>
                </div>
            )}
        </div>
    );
}
