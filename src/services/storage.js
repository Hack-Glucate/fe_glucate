import AsyncStorage from '@react-native-async-storage/async-storage';

const TOKEN_KEY = 'glucate_auth_token';
const USER_KEY = 'glucate_user';

export async function saveAuth(token, user) {
    await AsyncStorage.multiSet([
        [TOKEN_KEY, token],
        [USER_KEY, JSON.stringify(user)],
    ]);
}

export async function getToken() {
    return AsyncStorage.getItem(TOKEN_KEY);
}

export async function getUser() {
    const raw = await AsyncStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
}

export async function clearAuth() {
    await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
}

const LIMIT_KEY = 'glucate_sugar_limit';

export async function getSugarLimit() {
    const raw = await AsyncStorage.getItem(LIMIT_KEY);
    return raw ? parseInt(raw, 10) : 50;
}

export async function setSugarLimit(limit) {
    await AsyncStorage.setItem(LIMIT_KEY, limit.toString());
}
