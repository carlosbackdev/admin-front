// Sesión del panel de admin: guarda el JWT del back y comprueba que sea de un ADMIN.
const TOKEN_KEY = 'motogear_admin_token';

function decodePayload(token) {
    try {
        const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
        return JSON.parse(atob(base64));
    } catch {
        return null;
    }
}

export function getToken() {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return null;
    const payload = decodePayload(token);
    // Token roto o caducado: se trata como sesión cerrada
    if (!payload || (payload.exp && payload.exp * 1000 <= Date.now())) {
        localStorage.removeItem(TOKEN_KEY);
        return null;
    }
    return token;
}

export function isAuthenticated() {
    return getToken() !== null;
}

export function saveSession(authResponse) {
    if (!authResponse?.token) throw new Error('El servidor no ha devuelto token');
    if (authResponse.role !== 'ADMIN') {
        throw new Error('Esta cuenta no tiene permisos de administrador');
    }
    localStorage.setItem(TOKEN_KEY, authResponse.token);
}

export function logout() {
    localStorage.removeItem(TOKEN_KEY);
}
