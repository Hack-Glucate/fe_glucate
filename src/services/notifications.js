import { authRequest } from './api';
import { getToken } from './storage';

export async function getNotifications() {
    const token = await getToken();
    if (!token) throw new Error("No token");
    const json = await authRequest('/notifications', token);
    return json.data || [];
}

export async function markNotificationAsRead(id) {
    const token = await getToken();
    if (!token) throw new Error("No token");
    const json = await authRequest(`/notifications/${id}/read`, token, {
        method: 'PUT'
    });
    return json;
}
