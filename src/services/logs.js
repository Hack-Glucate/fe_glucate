import { authRequest } from './api';
import { getToken } from './storage';

export async function addFoodLog(logData) {
    const token = await getToken();
    if (!token) throw new Error("No token");
    const json = await authRequest('/logs', token, {
        method: 'POST',
        body: JSON.stringify(logData),
    });
    return json.data;
}

export async function addWaterLog(amount_ml) {
    const token = await getToken();
    if (!token) throw new Error("No token");
    const json = await authRequest('/logs/water', token, {
        method: 'POST',
        body: JSON.stringify({ amount_ml }),
    });
    return json.data;
}

export async function updateHealthProfile(sugar_target) {
    const token = await getToken();
    if (!token) throw new Error("No token");
    const json = await authRequest('/user/health-profile', token, {
        method: 'PUT',
        body: JSON.stringify({ daily_sugar_target: sugar_target }),
    });
    return json.data;
}

export async function getLogs(limit = 20) {
    const token = await getToken();
    if (!token) throw new Error("No token");
    const json = await authRequest(`/logs?limit=${limit}`, token);
    return json.data;
}

export async function getDailySummary(dateStr = '') {
    const token = await getToken();
    if (!token) throw new Error("No token");
    const query = dateStr ? `?date=${dateStr}` : '';
    const json = await authRequest(`/logs/summary${query}`, token);
    return json.data;
}

export async function deleteLog(id) {
    const token = await getToken();
    if (!token) throw new Error("No token");
    const json = await authRequest(`/logs/${id}`, token, {
        method: 'DELETE',
    });
    return json;
}
