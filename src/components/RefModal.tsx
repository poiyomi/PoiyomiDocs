import React from 'react';
import BrowserOnly from '@docusaurus/BrowserOnly';
import { useLocation } from '@docusaurus/router';
import { buttonClasses } from '@site/src/components/Button';

type RefSpec = {
    label: string;
    message: string;
    cta: string;
    href: string;
};

const REF_MAP: Record<string, RefSpec> = {
    jinxxy: {
        label: 'Jinxxy',
        message: 'Find the downloads and installation instructions for Poiyomi Shaders on the "Download & Install" page, linked below.\n\nMake sure you follow the instructions on the page carefully to ensure there are no issues.',
        cta: 'Go to Download & Install',
        href: '/download?ref=jinxxy',
    },
    gumroad: {
        label: 'Gumroad',
        message: 'Find the downloads and installation instructions for Poiyomi Shaders on the "Download & Install" page, linked below.\n\nMake sure you follow the instructions on the page carefully to ensure there are no issues.',
        cta: 'Go to Download & Install',
        href: '/download?ref=gumroad',
    }
};

// Toggle: Developer use only.
// LEAVE THIS SET TO false ON PRODUCTION BUILDS!
const ALWAYS_SHOW_ON_REF = false;

function Modal({
    open,
    onClose,
    children,
}: { open: boolean; onClose: () => void; children: React.ReactNode }) {
    if (!open) return null;
    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label="Referral modal"
            className="fixed inset-0 z-[9999] grid place-items-center bg-black/50 p-4 backdrop-blur-sm">
            <div className="w-full max-w-[620px] rounded-2xl border border-emphasis-200 bg-surface p-6 text-content shadow-2xl">
                {children}
                <div className="mt-4 flex justify-end gap-2">
                    <button onClick={onClose} className={buttonClasses({ variant: 'secondary', outline: true })} type="button">
                        Dismiss
                    </button>
                </div>
            </div>
        </div>
    );
}

// Hooks have to live in a component of their own: BrowserOnly renders its fallback (no hooks) on the server and
// during hydration, then this, so calling them straight from BrowserOnly's callback changes the order of hooks.
function RefModalContent() {
    const location = useLocation();

    // Capture Ref on first mount
    const [capturedRef] = React.useState<string | null>(() => {
        const params = new URLSearchParams(location.search);
        return params.get('ref');
    });

    // Spec never depends on Live URL
    const spec = capturedRef ? REF_MAP[capturedRef] : undefined;

    // Open logic
    const storageKey = spec ? `ref_seen_${capturedRef}` : '';
    const [open, setOpen] = React.useState<boolean>(() => {
        if (!spec) return false;
        return ALWAYS_SHOW_ON_REF ? true : sessionStorage.getItem(storageKey) !== '1';
    });

    // In dev mode, keep it open whenever a ref was captured (no URL dependency)
    React.useEffect(() => {
        if (ALWAYS_SHOW_ON_REF && spec) setOpen(true);
    }, [spec]);

    // Mark as seen
    React.useEffect(() => {
        if (!ALWAYS_SHOW_ON_REF && spec && open) {
            sessionStorage.setItem(storageKey, '1');
        }
    }, [spec, open, storageKey]);

    if (!spec) return null;

    return (
        <Modal open={open} onClose={() => setOpen(false)}>
            <div className="grid gap-3">
                <strong className="font-display text-xl">Welcome, {spec.label} Customers!</strong>
                <p className="m-0 whitespace-pre-line text-emphasis-800">{spec.message}</p>
                <div className="mt-2 flex justify-end gap-2">
                    <a className={buttonClasses({ size: 'lg' })} href={spec.href}>
                        {spec.cta}
                    </a>
                </div>
            </div>
        </Modal>
    );
}

export default function RefModal() {
    return <BrowserOnly>{() => <RefModalContent />}</BrowserOnly>;
}
