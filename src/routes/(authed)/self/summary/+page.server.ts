import { API_AUTH_HOURS, API_AUTH_LAST_HEARTBEAT, API_AUTH_ME, API_AUTH_PROJECTS, API_AUTH_STREAK, API_AUTH_TIME, API_MY_HEARTBEATS, API_MY_LAST_HEARTBEAT, API_USER_STATS_URL, API_USER_SUMMARY_URL } from "$env/static/private";
import { fetchJsonOrStatus } from "$lib/util";
import { error } from "@sveltejs/kit";
import util from 'util';

export async function load({ cookies }) {
    const token = cookies.get("token");

    const me = await fetchJsonOrStatus(API_AUTH_ME, token);
    if (typeof me !== "object") {
        error(403, "This page requires authentication");
    }

    // const hours = await fetchJsonOrStatus(API_AUTH_HOURS, token);
    // const time = await fetchJsonOrStatus(API_AUTH_TIME, token);
    // const streak = await fetchJsonOrStatus(API_AUTH_STREAK, token);
    // const projects = await fetchJsonOrStatus(API_AUTH_PROJECTS, token);
    // const lastHeartbeat = await fetchJsonOrStatus(API_AUTH_LAST_HEARTBEAT, token);
    // const heartbeats = await fetchJsonOrStatus(API_MY_HEARTBEATS, token);
    // const mostRecentHeartbeat = await fetchJsonOrStatus(API_MY_LAST_HEARTBEAT, token);

    // const user = me.id;

    const summaryUrl = util.format(API_USER_SUMMARY_URL, 'my');
    const summary = await fetchJsonOrStatus(summaryUrl);

    if (typeof summary === "number") return { status: summary };

    const statsUrl = util.format(API_USER_STATS_URL, 'my');
    const stats = await fetchJsonOrStatus(statsUrl, token);

    if (typeof stats === "number") return { status: stats };

    return {
        ...summary,
        ...stats,
        status: 200
    };
}