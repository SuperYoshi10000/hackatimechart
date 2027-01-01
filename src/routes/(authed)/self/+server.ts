import { redirect } from "@sveltejs/kit";

export function GET({ url }) {
    redirect(308, "/self/summary" + url.search);
}