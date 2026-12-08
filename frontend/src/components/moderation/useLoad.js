import {useCallback, useEffect, useState} from 'react';

// Загрузка данных экрана модерации: data, loading, error, reload. Без кэша.
export const useLoad = (loader, deps = []) => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // eslint-disable-next-line react-hooks/exhaustive-deps
    const reload = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            setData(await loader());
        } catch (e) {
            setData(null);
            setError(e);
        } finally {
            setLoading(false);
        }
    }, deps);

    useEffect(() => {
        reload();
    }, [reload]);

    return {data, loading, error, reload};
};
