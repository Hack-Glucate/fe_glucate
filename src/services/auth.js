import api from './api';
import { saveAuth } from './storage';

/**
 * Login — saves token + user to storage on success.
 * Returns { token, user }.
 */
export async function login(email, password) {
    const response = await api.post('/auth/login', { email, password });
    const { token, user } = response.data;
    await saveAuth(token, user);
    return response.data;
}

/**
 * Register — saves token + user to storage on success.
 * Returns { token, user }.
 * @param {'patient'|'doctor'} role
 */
export async function register(name, email, phone, password, role = 'patient') {
    const response = await api.post('/auth/register', { name, email, phone, password, role });
    const { token, user } = response.data;
    await saveAuth(token, user);
    return response.data;
}

/**
 * Fetch the current logged-in user from GET /user/me.
 * Requires a valid token.
 */
export async function fetchMe() {
    const response = await api.get('/user/me');
    return response.data; // { user, health_profile }
}
