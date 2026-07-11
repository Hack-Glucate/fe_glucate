const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'https://be-glucate.devryan.my.id';

/**
 * Core fetch wrapper — throws structured error on non-2xx responses.
 * @param {string} endpoint - e.g. '/auth/login'
 * @param {RequestInit} options
 */
async function request(endpoint, options = {}) {
    const url = `${BASE_URL}${endpoint}`;

    const config = {
        headers: {
            'Content-Type': 'application/json',
            ...options.headers,
        },
        ...options,
    };

    const method = (config.method ?? 'GET').toUpperCase();
    console.log(`[API] ▶ ${method} ${url}`);
    if (config.body) {
        try { console.log('[API] Body:', JSON.parse(config.body)); } catch { }
    }

    const response = await fetch(url, config);
    const rawText = await response.text();

    // Always log raw response for debugging
    console.log(`[API] ◀ ${method} ${url} → ${response.status}`);
    console.log('[API] Raw response:', rawText);

    // Attempt JSON parse
    let json = null;
    try {
        json = JSON.parse(rawText);
        console.log('[API] Parsed JSON:', json);
    } catch {
        // Server returned non-JSON (HTML error page, etc.)
        console.warn('[API] ⚠️ Response is not valid JSON');
        throw new Error(`Server error (${response.status}). Try again later.`);
    }

    if (!response.ok || json.success === false) {
        const message = json?.message ?? `Request failed with status ${response.status}`;
        throw new Error(message);
    }

    return json;
}

/** Authenticated request — injects Bearer token from storage */
export async function authRequest(endpoint, token, options = {}) {
    return request(endpoint, {
        ...options,
        headers: {
            Authorization: `Bearer ${token}`,
            ...options.headers,
        },
    });
}

export default request;
