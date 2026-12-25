import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MantineProvider } from "@mantine/core";
import axios, { AxiosError, AxiosResponse } from "axios";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import { ApiRequest } from "../domain/services/ApiRequest";
import { Header } from "../header/Header";
import { AuthProvider } from "./AuthProvider";

vi.mock("@react-oauth/google", () => ({
    GoogleOAuthProvider: ({ children }: { children: React.ReactNode }) => children,
    GoogleLogin: ({ onSuccess }: { onSuccess: (r: { credential: string }) => void }) =>
        <button onClick={() => onSuccess({ credential: "google-token" })}>Google</button>,
}));

const tokenExpiringIn = (seconds: number) =>
    `header.${btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + seconds }))}.signature`;

const httpError = (status: number) =>
    new AxiosError("failed", undefined, undefined, undefined, { status } as AxiosResponse);

const storeSession = (token: string) => {
    localStorage.setItem("rusty_auth_token", token);
    localStorage.setItem("rusty_auth_name", "Owner");
};

const renderHeader = () => render(
    <MantineProvider>
        <MemoryRouter>
            <AuthProvider><Header title="Rusty Rhino" /></AuthProvider>
        </MemoryRouter>
    </MantineProvider>
);

const signIn = async () => {
    fireEvent.click(screen.getByText("Sign in"));
    fireEvent.click(await screen.findByText("Google"));
};

describe("Google sign-in", () => {
    beforeEach(() => {
        vi.stubEnv("VITE_GOOGLE_CLIENT_ID", "test-client");
        vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
        vi.stubGlobal("ResizeObserver", class { observe() { } unobserve() { } disconnect() { } });
    });

    afterEach(() => {
        cleanup();
        localStorage.clear();
        vi.restoreAllMocks();
        vi.unstubAllEnvs();
        vi.unstubAllGlobals();
    });

    it("signs in an allowed account", async () => {
        const token = tokenExpiringIn(3600);
        const post = vi.spyOn(axios, "post").mockResolvedValue({ data: { token, name: "Owner" } });
        renderHeader();
        await signIn();

        expect(await screen.findByText("Owner")).toBeTruthy();
        expect(post).toHaveBeenCalledWith(expect.stringMatching(/\/auth\/google$/), { credential: "google-token" });
        expect(localStorage.getItem("rusty_auth_token")).toBe(token);
    });

    it("keeps an unauthorized account signed out and says why", async () => {
        vi.spyOn(axios, "post").mockRejectedValue(httpError(403));
        renderHeader();
        await signIn();

        expect((await screen.findByRole("alert")).textContent).toContain("isn't authorized");
        expect(screen.getByText("Sign in")).toBeTruthy();
        expect(localStorage.getItem("rusty_auth_token")).toBeNull();
    });

    it("discards an expired stored session", () => {
        storeSession(tokenExpiringIn(-1));
        renderHeader();

        expect(screen.getByText("Sign in")).toBeTruthy();
        expect(localStorage.getItem("rusty_auth_token")).toBeNull();
    });

    it("signs out when the API rejects the session", async () => {
        storeSession(tokenExpiringIn(3600));
        vi.spyOn(axios, "request").mockRejectedValue(httpError(401));
        renderHeader();
        expect(screen.getByText("Owner")).toBeTruthy();

        await act(async () => {
            await new ApiRequest(undefined, {}).execute().catch(() => undefined);
        });

        await waitFor(() => expect(screen.getByText("Sign in")).toBeTruthy());
        expect(localStorage.getItem("rusty_auth_token")).toBeNull();
    });
});
