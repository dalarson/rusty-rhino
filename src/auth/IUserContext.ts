export interface IUserContext {
    isAdmin: boolean;
    name: string | undefined;
    getToken: () => string;
    login: (googleCredential: string) => Promise<void>;
    logout: () => void;
}