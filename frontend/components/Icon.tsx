const PATHS = {
    home: 'M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6',
    grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
    plus: 'M12 5v14M5 12h14',
    user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0',
    eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.500 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z',
    eyeOff: 'M3 3l18 18M10.6 5.1A10 10 0 0122 12a17 17 0 01-2.2 3.2M6.5 6.5A17 17 0 002 12s3.5 7 10 7a10 10 0 005-1.300M9.900 9.900a3 3 0 004.2 4.2',
    edit: 'M4 20h4L19 9l-4-4L4 16zM13.500 6.500l4 4',
    detail: 'M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7',
    trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6',
    copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
    image: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M9 9h.01',
    close: 'M6 6l12 12M18 6L6 18',
    search: 'M11 18a7 7 0 100-14 7 7 0 000 14zM16 16l5 5',
    back: 'M15 5l-7 7 7 7',
    card: 'M3 6h18v12H3zM3 10h18M7 15h4',
    id: 'M3 5h18v14H3zM9 12a2 2 0 100-4 2 2 0 000 4zM6 16c.5-3 5.500-3 6 0M15 10h3M15 14h3',
    car: 'M5 17H3v-5l2-5h14l2 5v5h-2M5 17a2 2 0 104 0 2 2 0 00-4 0zM15 17a2 2 0 104 0 2 2 0 00-4 0zM9 17h6M3 12h18',
    globe: 'M12 21a9 9 0 100-18 9 9 0 000 18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
    shield: 'M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6zM9 12l2 2 4-4',
    folder: 'M3 6h6l2 3h10v10H3z',
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, className = 'h-5 w-5' }: { name: IconName; className?: string }) {
    return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8"
            strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={PATHS[name]} />
        </svg>
    );
}
