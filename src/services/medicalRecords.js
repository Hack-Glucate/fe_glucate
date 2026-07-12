import { authRequest } from './api';
import { getToken } from './storage';

export async function getMedicalRecords() {
    const token = await getToken();
    if (!token) throw new Error("No token");
    const json = await authRequest('/medical-records', token);
    return json.data || [];
}
