import { redirect } from '@sveltejs/kit';

export async function GET({ url, cookies }) {
    cookies.delete("token", { path: "/" });
    redirect(303, "/");
}