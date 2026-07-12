import { authRequest } from './api';
import { getToken } from './storage';

export async function getHealthProfile() {
    const token = await getToken();
    if (!token) throw new Error("No token");
    const json = await authRequest('/user/health-profile', token);
    return json.data;
}

export async function updateHealthProfile(profileData) {
    const token = await getToken();
    if (!token) throw new Error("No token");
    const json = await authRequest('/user/health-profile', token, {
        method: 'PUT',
        body: JSON.stringify(profileData),
    });
    return json.data;
}

export async function updateProfile(userData) {
    const token = await getToken();
    if (!token) throw new Error("No token");
    const json = await authRequest('/user/me', token, {
        method: 'PATCH',
        body: JSON.stringify(userData),
    });
    return json.data;
}
