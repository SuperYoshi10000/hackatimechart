export function getHMSFromTime(time: number): [number, number, number] {
    return [
        Math.floor(time / 3600), // hours
        Math.floor((time % 3600) / 60), // minutes
        time % 60 // seconds
    ]
}

export async function fetchJsonOrStatus(url: string, token?: string) {
    const p = token ? fetch(url, {
        headers: [
            ["Authorization", `Bearer ${token}`]
        ]
    }) : fetch(url);
    return p.then(res => {
        if (res.ok) return res.json();
        return res.status;
    });
}