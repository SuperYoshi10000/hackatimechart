import { API_PROJECT_URL, API_HEARTBEAT_URL, API_AUTH_ME } from "$env/static/private";
import type { Project, HeartbeatSpanList } from "$lib/types";
import { fetchJsonOrStatus } from "$lib/util";
import util from 'util';

export async function load({url, params, cookies}) {
    const token = cookies.get("token");
    const me = await fetchJsonOrStatus(API_AUTH_ME, token);
    const user = me.id;
    const { name } = params;

    const projectUrl = util.format(API_PROJECT_URL, 'my', name);
    const heartbeatUrl = util.format(API_HEARTBEAT_URL, 'my', name);

    const project: Project = await fetchJsonOrStatus(projectUrl);

    if (typeof project === "number") return {
        status: project
    }

    const heartbeats: HeartbeatSpanList = await fetch(heartbeatUrl, {
        headers: [
            ["Authorization", `Bearer ${token}`]
        ]
    }).then(async res => {
        if (res.ok) return res.json();
        throw new Error(`Failed to fetch heartbeats: ${res.status} ${res.statusText}:\n${await res.text()}`);
    });

    return {
        ...project,
        heartbeats: heartbeats.spans,
        status: 200
    }
}