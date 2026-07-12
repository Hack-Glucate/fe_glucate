import { authRequest } from './api';
import { getToken } from './storage';

export async function bookConsultation(data) {
    const token = await getToken();
    if (!token) throw new Error("No token");
    const json = await authRequest('/consultations', token, {
        method: 'POST',
        body: JSON.stringify(data),
    });
    return json.data;
}

export async function confirmPayment(id, data) {
    const token = await getToken();
    if (!token) throw new Error("No token");
    const json = await authRequest(`/consultations/${id}/confirm-payment`, token, {
        method: 'POST',
        body: JSON.stringify(data),
    });
    return json.data;
}

export async function getMyConsultations() {
    const token = await getToken();
    if (!token) throw new Error("No token");
    const json = await authRequest('/consultations/me', token);
    return json.data;
}

export async function completeConsultation(id) {
    const token = await getToken();
    if (!token) throw new Error("No token");
    const json = await authRequest(`/consultations/${id}/complete`, token, {
        method: 'POST',
    });
    return json.data;
}
