import { useEffect, useState } from 'react';

export function useAdminResource(load, key) {
    const [result, setResult] = useState(null);
    const [version, setVersion] = useState(0);

    useEffect(() => {
        let active = true;
        load(key).then(
            ({ data }) => active && setResult({ key, version, data }),
            () => active && setResult({ key, version, error: true }),
        );
        return () => { active = false; };
    }, [key, load, version]);

    const current = result?.key === key && result.version === version ? result : null;
    return {
        data: current?.data,
        error: current?.error,
        loading: !current,
        reload: () => setVersion(previous => previous + 1),
    };
}
