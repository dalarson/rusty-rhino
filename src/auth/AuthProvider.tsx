import { useCallback, useEffect, useState } from "react"
import { AuthContext } from "./AuthContext"
import { clearSession, ISession, loadSession, onSessionExpired, saveSession } from "./session"
import axios from "axios"

export interface IAuthProviderProps {
    children: React.ReactNode;
}

const loginUrl = `${import.meta.env.VITE_RUSTY_API_BASE_URL}/auth/google`;

export const AuthProvider = (props: IAuthProviderProps) => {
    const [session, setSession] = useState<ISession | undefined>(loadSession);

    const login = useCallback(async (googleCredential: string) => {
        const { data } = await axios.post<ISession>(loginUrl, { credential: googleCredential });
        saveSession(data);
        setSession(data);
    }, []);

    const logout = useCallback(() => {
        clearSession();
        setSession(undefined);
    }, []);

    useEffect(() => onSessionExpired(logout), [logout]);

    const getToken = useCallback(() => session?.token ?? "", [session]);

    return (
        <AuthContext.Provider value={{ isAdmin: !!session, name: session?.name, getToken, login, logout }}>
            {props.children}
        </AuthContext.Provider>
    );
}
