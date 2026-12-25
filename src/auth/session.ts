const TOKEN_KEY = "rusty_auth_token";
const NAME_KEY = "rusty_auth_name";
const SESSION_EXPIRED_EVENT = "rusty-session-expired";

export interface ISession {
    token: string;
    name: string;
}

const isExpired = (token: string): boolean => {
    try {
        const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
        const { exp } = JSON.parse(atob(payload));
        return typeof exp !== "number" || exp * 1000 <= Date.now();
    } catch {
        return true;
    }
};

export const saveSession = (session: ISession): void => {
    localStorage.setItem(TOKEN_KEY, session.token);
    localStorage.setItem(NAME_KEY, session.name);
};

export const clearSession = (): void => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(NAME_KEY);
};

/** Returns the stored session, discarding it if it has expired. */
export const loadSession = (): ISession | undefined => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return undefined;
    if (isExpired(token)) {
        clearSession();
        return undefined;
    }
    return { token, name: localStorage.getItem(NAME_KEY) ?? "" };
};

export const notifySessionExpired = (): void => {
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
};

export const onSessionExpired = (handler: () => void): (() => void) => {
    window.addEventListener(SESSION_EXPIRED_EVENT, handler);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, handler);
};
