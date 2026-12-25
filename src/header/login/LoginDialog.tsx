import { useState } from "react";
import { Center, Loader, Modal, Stack, Text } from "@mantine/core";
import { GoogleLogin, GoogleOAuthProvider } from "@react-oauth/google";
import axios from "axios";
import { ILoginDialogProps } from "./ILoginDialogProps";

const SIGN_IN_FAILED = "Sign-in failed. Please try again.";

export const LoginDialog = (props: ILoginDialogProps): JSX.Element => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    const [isLoading, setLoading] = useState(false);
    const [error, setError] = useState(clientId ? "" : "Google sign-in is not configured.");

    const onCredential = async (credential: string | undefined) => {
        if (!credential) {
            setError(SIGN_IN_FAILED);
            return;
        }
        setLoading(true);
        setError("");
        try {
            await props.onSubmit(credential);
        } catch (e) {
            const notAuthorized = axios.isAxiosError(e) && e.response?.status === 403;
            setError(notAuthorized ? "This Google account isn't authorized to sign in." : SIGN_IN_FAILED);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            opened={props.isOpen}
            onClose={props.onClose}
            centered
            title={"Admin login"}
        >
            <Stack>
                {clientId && (
                    <GoogleOAuthProvider clientId={clientId} onScriptLoadError={() => setError("Could not load Google sign-in.")}>
                        <Center>
                            {isLoading
                                ? <Loader type="dots" />
                                : <GoogleLogin
                                    onSuccess={(response) => onCredential(response.credential)}
                                    onError={() => setError(SIGN_IN_FAILED)}
                                />}
                        </Center>
                    </GoogleOAuthProvider>
                )}
                {error && <Text c="red" size="sm" ta="center" role="alert">{error}</Text>}
            </Stack>
        </Modal>
    );
}
