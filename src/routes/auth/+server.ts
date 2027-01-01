import { API_OAUTH_REDIRECT_URL, API_OAUTH_TOKEN_URL, API_UID } from '$env/static/private';
import { redirect } from '@sveltejs/kit';

export interface TokenResponse {
  "access_token": string,
  "token_type": string,
  "expires_in": number,
  "scope": string,
  "created_at": number
}

export async function GET({ url, cookies }) {
    const code = url.searchParams.get("code");
    if (!code) { // Either the user rejected authentication or some other error happened
        const error = url.searchParams.get("error") ?? undefined;
        return new Response(error, { status: 500 });
    }

    

    const response = await fetch(API_OAUTH_TOKEN_URL, {
        method: "POST",
        body: new URLSearchParams({
            client_id: API_UID,
            code,
            redirect_uri: API_OAUTH_REDIRECT_URL,
            grant_type: "authorization_code"
        })
    });
    if (response.status !== 200) return response;
    
    const body: TokenResponse = await response.json();
    const token = body.access_token;

    cookies.set("token", token, {
        sameSite: "strict",
        //secure: true,
        maxAge: 365 * 86400,
        path: "/"
    });

    // const userInfo = await fetch()

    redirect(300, "/self");
}