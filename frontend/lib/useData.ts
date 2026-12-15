'use client';
import { useCallback, useEffect, useState } from 'react';
import { api, errorText } from './api';
import type { Category, Entry } from './records';

export function useData() {
    const [data, setData] = useState<{ entries: Entry[]; categories: Category[] }>();
    const [error, setError] = useState('');

    const reload = useCallback(async () => {
        try {
            const [categories, entries] = await Promise.all([api<Category[]>('/categories'), api<Entry[]>('/records')]);
            setData({ categories, entries });
            setError('');
        } catch (e) { setError(errorText(e)); }
    }, []);

    useEffect(() => {
        reload();
        window.addEventListener('focus', reload); // ambil perubahan dari perangkat lain
        return () => window.removeEventListener('focus', reload);
    }, [reload]);

    return { data, error, reload };
}
