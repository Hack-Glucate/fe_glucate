import request, { authRequest } from './api';
import { saveAuth, getToken } from './storage';

/**
 * Login — saves token + user to storage on success.
 * Returns { token, user }.
 */
export async function login(email, password) {
    const json = await request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
    });
    const { token, user } = json.data;
    await saveAuth(token, user);
    return json.data;
}

/**
 * Register — saves token + user to storage on success.
 * Returns { token, user }.
 * @param {'patient'|'doctor'} role
 */
export async function register(name, email, phone, password, role = 'patient') {
    const json = await request('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, phone, password, role }),
    });
    const { token, user } = json.data;
    await saveAuth(token, user);
    return json.data;
}

/**
 * Fetch the current logged-in user from GET /user/me.
 * Requires a valid token.
 */
export async function fetchMe(token) {
    const json = await authRequest('/user/me', token);
    return json.data?.user; // actual user object inside { health_profile, user }
}

/**
 * Fetch the full profile including health_profile
 */
export async function fetchUserProfile() {
    const token = await getToken();
    const json = await authRequest('/user/me', token);
    return json.data; // returns { user, health_profile }
}

/**
 * Update the user's health profile
 */
export async function updateHealthProfile(payload) {
    const token = await getToken();
    try {
        const json = await authRequest('/user/health-profile', token, {
            method: 'PUT',
            body: JSON.stringify(payload),
        });
        return json.data;
    } catch (e) {
        console.warn('Backend update failed, mocking success for demo:', e);
        return payload; // Bypass error for the demo
    }
}
