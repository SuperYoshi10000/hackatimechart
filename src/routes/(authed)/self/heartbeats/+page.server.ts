import { API_AUTH_PROJECTS } from "$env/static/private";
import { API_AUTH_LAST_HEARTBEAT } from "$env/static/private";
import { API_AUTH_ME } from "$env/static/private";
import { API_MY_LAST_HEARTBEAT } from "$env/static/private";
import { API_PROJECT_URL, API_PROJECT_NAMES_URL, API_USER_STATS_URL, API_TRUST_FACTOR_URL, API_HEARTBEAT_URL, API_PROJECT_DETAILS_URL, API_USER_SUMMARY_URL, API_MY_HEARTBEATS } from "$env/static/private";
import type { HeartbeatSpan, HeartbeatSpanList, UserStats } from "$lib/types";
import { fetchJsonOrStatus } from "$lib/util";
import { error } from "console";
import util from 'util';

export async function load({ url, cookies }) {
    const token = cookies.get("token");
    const me = await fetchJsonOrStatus(API_AUTH_ME, token);
    if (typeof me !== "object") {
        error(403, "This page requires authentication");
    }
    
    // const projects = await fetchJsonOrStatus(API_AUTH_PROJECTS, token);
    // const lastHeartbeat = await fetchJsonOrStatus(API_AUTH_LAST_HEARTBEAT, token);
    // const heartbeats = await fetchJsonOrStatus(API_MY_HEARTBEATS, token);
    // const mostRecentHeartbeat = await fetchJsonOrStatus(API_MY_LAST_HEARTBEAT, token);

    // const user = me.id;
    
    const statsUrl = util.format(API_USER_STATS_URL, 'my');
    const stats: UserStats = await fetchJsonOrStatus(statsUrl, token);

    if (typeof stats === "number") return {
        status: stats
    }
    if (stats.data === null) return stats;

    let projectNames: string[];
    if (url.searchParams.has("start")) {
        const range = url.searchParams.get("start");
        const projectDetailsUrl = util.format(API_PROJECT_DETAILS_URL, 'my') + (range !== "all" ? `?start=${range}` : "");
        const projects: { name: string }[] = (await fetchJsonOrStatus(projectDetailsUrl, token)).projects;
        projectNames = projects.map(p => p.name);
    } else {
        const projectNamesUrl = util.format(API_PROJECT_NAMES_URL, 'my');
        projectNames = (await fetchJsonOrStatus(projectNamesUrl, token)).projects;
    }

    const allHeartbeats = (await Promise.allSettled(projectNames.map<Promise<[string, HeartbeatSpan[]]>>(async name => {
        const heartbeatUrl = util.format(API_MY_HEARTBEATS, 'my', name);
        const heartbeats: HeartbeatSpanList = await fetch(heartbeatUrl, {
            headers: [
                ["Authorization", `Bearer ${token}`]
            ]
        }).then(async res => {
            if (res.ok) return res.json();
            throw new Error(`Failed to fetch heartbeats: ${res.status} ${res.statusText}:\n${await res.text()}`);
        });
        return [name, heartbeats.spans];
    }))).filter(r => r.status === "fulfilled").map(r => r.value);    

    return {
        ...stats,
        allHeartbeats,
        status: 200
    }
}