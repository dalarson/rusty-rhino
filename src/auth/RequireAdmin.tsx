import { Navigate } from "react-router-dom";
import { useAuth } from "./useAuth";

export const RequireAdmin = ({ children }: { children: React.ReactNode }): JSX.Element => {
    const { isAdmin } = useAuth();
    return isAdmin ? <>{children}</> : <Navigate to="/" replace />;
};
