import { API_OAUTH_REDIRECT_URL, API_OAUTH_URL, API_UID } from '$env/static/private';
import { redirect } from '@sveltejs/kit';

export function load({ cookies }) {
    if (!cookies.get("token")) {
        redirect(303, `${API_OAUTH_URL}?client_id=${API_UID}&redirect_uri=${API_OAUTH_REDIRECT_URL}&response_type=code&scope=profile+read`);
    }
}