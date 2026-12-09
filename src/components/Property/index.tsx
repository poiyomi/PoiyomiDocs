import React, { type ReactNode } from 'react';
import clsx from 'clsx';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye } from '@fortawesome/free-solid-svg-icons';
import PropertyIcon from '@site/src/components/PropertyIcon';

// Every `type` a <Property> can have. `icon` is a PropertyIcon name; types without one show just the label.
const TYPES: Record<string, { label: string; icon?: string }> = {
    toggle: { label: 'Toggle', icon: 'toggle' },
    toggles: { label: 'Vector Toggles', icon: 'vectortoggles' },
    float: { label: 'Float', icon: 'float' },
    range: { label: 'Range', icon: 'floatrange' },
    int: { label: 'Integer', icon: 'int' },
    digit: { label: 'Integer', icon: 'float' },
    clamped: { label: 'Clamped Slider', icon: 'floatclamped' },
    float2: { label: 'Float2', icon: 'float2' },
    float3: { label: 'Float3', icon: 'float3' },
    float4: { label: 'Float4', icon: 'float4' },
    vector2: { label: 'Vector2', icon: 'float2' },
    vector3: { label: 'Vector3', icon: 'float3' },
    vector4: { label: 'Vector4', icon: 'float4' },
    curve: { label: 'Vector Curve', icon: 'vectorcurve' },
    color: { label: 'Color', icon: 'color' },
    texture: { label: 'Texture Slot', icon: 'texture' },
    dropdown: { label: 'Dropdown', icon: 'dropdown' },
    logicgate: { label: 'Logic Gate' },
};

// Other names accepted for `type`, so the PropertyIcon names used in older docs keep working.
const ALIASES: Record<string, string> = {
    floatrange: 'range',
    slider: 'int',
    integer: 'int',
    multislider: 'clamped',
    floatclamped: 'clamped',
    vectorcurve: 'curve',
    bool: 'toggle',
    boolean: 'toggle',
    checkbox: 'toggle',
    vectortoggles: 'toggles',
    buttonvector: 'toggles',
    // HDR colors are shown as plain Colors, matching the Shader UI.
    hdr: 'color',
    hdrcolor: 'color',
    enum: 'dropdown',
    logic: 'logicgate',
};

// What a texture slot expects (`texture` prop), and whether that kind of texture is sRGB by default.
const TEXTURES: Record<string, { label: string; srgb: boolean }> = {
    color: { label: 'Color texture', srgb: true },
    data: { label: 'Data texture', srgb: false },
    normal: { label: 'Normal map', srgb: false },
    cubemap: { label: 'Cubemap', srgb: true },
    gradient: { label: 'Gradient texture', srgb: true },
    array: { label: 'Texture array', srgb: true },
    volume: { label: '3D volume texture', srgb: false },
};

type Scalar = string | number | boolean;

type PropertyProps = {
    /** Property type, e.g. `toggle`, `range`, `dropdown`, `texture`. See TYPES above. */
    type: string;
    /** Replaces the type's display name. */
    label?: string;
    /** Choices of a dropdown or logic gate, or buttons of vector toggles, in the order they appear in the Shader UI. */
    options?: string[];
    /** Bounds of a range, integer or clamped slider. Pass strings (`"0.0"`) to keep the decimal. */
    min?: string | number;
    max?: string | number;
    /**
     * Default value. An object like `{X: 0.5, Y: 0.5}` shows one value per axis.
     * For vector toggles, the list of buttons that are on, like `['Base']`.
     */
    default?: Scalar | Scalar[] | Record<string, Scalar>;
    /** What a texture slot expects: `color`, `data`, `normal`, `cubemap`, `gradient`, `array` or `volume`. */
    texture?: string;
    /** Overrides the sRGB setting implied by `texture`. */
    srgb?: boolean;
    /** Condition for the property to be shown in the Shader UI, e.g. "[Shape Clip](#shape-clip) is enabled". */
    children?: ReactNode;
};

const format = (value: Scalar) => (typeof value === 'boolean' ? (value ? 'On' : 'Off') : String(value));

// One value, in a monospace chip.
const chip = 'inline-flex items-center gap-[0.4em] whitespace-nowrap rounded-[0.3rem] border border-emphasis-300 bg-emphasis-100 px-[0.45em] font-mono text-[0.8rem] leading-[1.6]';
// Small gray label: the X/Y/Z/W of an axis, or the button of a vector toggle.
const axis = 'font-bold text-emphasis-600';

const isHexColor = (value: Scalar) => typeof value === 'string' && /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(value);

function Value({ value }: { value: Scalar }) {
    return (
        <span className={chip}>
            {isHexColor(value) && (
                <span className="size-[0.8em] rounded-[0.2em] border border-emphasis-500" style={{ backgroundColor: String(value) }} />
            )}
            {format(value)}
        </span>
    );
}

function DefaultValue({ value, empty }: { value: Scalar | Scalar[] | Record<string, Scalar>; empty: string }) {
    if (typeof value !== 'object') return <Value value={value} />;
    if (Array.isArray(value)) {
        if (value.length === 0) return <Value value={empty} />;
        return (
            <>
                {value.map((item) => (
                    <Value key={String(item)} value={item} />
                ))}
            </>
        );
    }
    return (
        <>
            {Object.entries(value).map(([axisName, axisValue]) => (
                <span key={axisName} className={chip}>
                    <span className={axis}>{axisName}</span>
                    {format(axisValue)}
                </span>
            ))}
        </>
    );
}

export default function Property({ type, label, options, min, max, default: defaultValue, texture, srgb, children }: PropertyProps) {
    const key = ALIASES[type.toLowerCase()] ?? type.toLowerCase();
    const info = TYPES[key];
    const isToggles = key === 'toggles';
    const textureInfo = texture ? TEXTURES[texture.toLowerCase()] : undefined;
    const isSrgb = srgb ?? textureInfo?.srgb;
    const hasRange = min !== undefined || max !== undefined;
    const defaults = Array.isArray(defaultValue)
        ? defaultValue.map(format)
        : defaultValue !== undefined && typeof defaultValue !== 'object'
          ? [format(defaultValue)]
          : [];
    // Dropdowns, logic gates and vector toggles mark their defaults among the options instead of repeating them in a row of their own.
    const defaultInOptions = options !== undefined && defaults.length > 0 && defaults.every((d) => options.includes(d));
    const showDefault = defaultValue !== undefined && !defaultInOptions;

    // Each label/value pair spans both columns of the box (a subgrid), so every label lines up.
    // On phones, each label goes above its value so the values get the whole width.
    const row = (
        term: ReactNode,
        content: ReactNode,
        { className = 'items-baseline', valueClassName = 'flex flex-wrap items-center gap-[0.3rem]' }: { className?: string; valueClassName?: string } = {},
    ) => (
        <div
            className={clsx(
                'col-span-full grid grid-cols-subgrid gap-x-4 px-3 py-[0.4rem] max-[480px]:gap-y-[0.2rem]',
                // A line above every row but the first. `border-0` keeps the other sides at zero: Tailwind's reset
                // isn't loaded, so a border style (like the dashed one below) would draw them at the browser's 3px.
                'border-0 not-first:border-t not-first:border-emphasis-200',
                className,
            )}>
            <dt className="m-0 flex items-center gap-[0.4rem] text-[0.6875rem] font-medium tracking-[0.06em] whitespace-nowrap text-emphasis-600 uppercase">
                {term}
            </dt>
            <dd className={clsx('m-0', valueClassName)}>{content}</dd>
        </div>
    );

    return (
        <dl
            className={clsx(
                'mx-0 mt-0 mb-(--ifm-leading) grid w-fit max-w-full min-w-[min(100%,20rem)] grid-cols-[max-content_minmax(0,1fr)] overflow-hidden',
                'rounded-(--ifm-global-radius) border border-emphasis-300 bg-surface text-sm/normal',
                'max-[480px]:w-auto max-[480px]:grid-cols-1',
            )}>
            {row(
                'Type',
                <>
                    {info?.icon && (
                        <span className="inline-flex shrink-0" aria-hidden="true">
                            <PropertyIcon name={info.icon} size="1.25rem" style={{ marginRight: 0 }} />
                        </span>
                    )}
                    <span className="font-bold">{label ?? info?.label ?? type}</span>
                </>,
                { className: 'items-center bg-emphasis-100', valueClassName: 'flex flex-wrap items-center gap-2' },
            )}
            {options &&
                row(
                    isToggles ? 'Buttons' : 'Options',
                    options.map((option, i) => {
                        const isDefault = defaultInOptions && defaults.includes(option);
                        return (
                            <span key={option} className={clsx(chip, isDefault && 'border-primary bg-primary/12')}>
                                {/* Each button writes to its own component of the vector. */}
                                {isToggles && i < 4 && <span className={axis}>{'XYZW'[i]}</span>}
                                {option}
                                {isDefault && (
                                    <span className="font-sans text-[0.625rem] font-bold tracking-[0.06em] text-primary uppercase">
                                        {isToggles ? 'on' : 'default'}
                                    </span>
                                )}
                            </span>
                        );
                    }),
                )}
            {hasRange &&
                row(
                    'Range',
                    <>
                        <Value value={min ?? '−∞'} />
                        <span className="text-[0.75rem] text-emphasis-600">to</span>
                        <Value value={max ?? '∞'} />
                    </>,
                )}
            {(textureInfo || isSrgb !== undefined) &&
                row(
                    'Accepts',
                    <>
                        {textureInfo?.label}
                        {isSrgb !== undefined && <Value value={`sRGB ${format(isSrgb)}`} />}
                    </>,
                )}
            {showDefault && row('Default', <DefaultValue value={defaultValue} empty={isToggles ? 'All off' : 'None'} />)}
            {children &&
                row(
                    <>
                        <FontAwesomeIcon icon={faEye} className="text-[0.8rem]" />
                        Shown when
                    </>,
                    children,
                    // The condition is a sentence of Markdown, so it flows as text instead of a row of chips.
                    { className: 'items-baseline not-first:border-dashed', valueClassName: 'block [&>p]:m-0 [&>p]:inline' },
                )}
        </dl>
    );
}
