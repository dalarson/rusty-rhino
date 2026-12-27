import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MantineProvider } from "@mantine/core";
import axios, { AxiosRequestConfig } from "axios";
import { QueryClient, QueryClientProvider } from "react-query";
import { vi } from "vitest";
import { AuthContext } from "../auth/AuthContext";
import { InventoryItem, InventoryItemType, InventoryStatus } from "../domain/types/InventoryItem";
import { Main } from "../Main";

const item = (id: string, status: InventoryStatus, price: number): InventoryItem => ({
    id, name: id, description: "Oak", price, status, sold: false, type: InventoryItemType.Misc, imgUrls: ["photo.jpg"],
});

const items = [
    item("Shop dresser", InventoryStatus.Available, 120),
    item("Unpriced shelf", InventoryStatus.Available, 0),
    item("Raw table", InventoryStatus.ComingSoon, 0),
    item("Priced bench", InventoryStatus.ComingSoon, 45.5),
    item("Sold desk", InventoryStatus.Archived, 300),
];

let requests: AxiosRequestConfig[];

const renderAt = (path: string, isAdmin = false) => {
    window.history.pushState({}, "", path);
    return render(
        <QueryClientProvider client={new QueryClient()}>
            <MantineProvider>
                <AuthContext.Provider value={{ isAdmin, name: "", getToken: () => "", login: vi.fn(), logout: vi.fn() }}>
                    <Main />
                </AuthContext.Provider>
            </MantineProvider>
        </QueryClientProvider>
    );
};

const writes = () => requests.filter((r) => r.method !== "get");

describe("Inventory sections", () => {
    beforeEach(() => {
        requests = [];
        vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
        vi.stubGlobal("ResizeObserver", class { observe() { } unobserve() { } disconnect() { } });
        vi.stubGlobal("IntersectionObserver", class { observe() { } unobserve() { } disconnect() { } });
        vi.spyOn(axios, "request").mockImplementation(async (config) => {
            requests.push(config);
            const id = decodeURIComponent(config.url!.split("/inventory/")[1] ?? "");
            return { data: id ? items.find((i) => i.id === id) : items };
        });
    });

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
        vi.unstubAllGlobals();
    });

    it("lists only available items in the shop and links to coming soon", async () => {
        const { container } = renderAt("/shop");
        await screen.findByText("Shop dresser");
        expect(screen.getByText("$120.00")).toBeTruthy();
        expect(screen.queryByText("Raw table")).toBeNull();
        expect(screen.queryByText("Sold desk")).toBeNull();
        expect(container.textContent).not.toContain("Unpriced shelf0");

        fireEvent.click(screen.getByText("Coming soon..."));
        await screen.findByText("Raw table");
        expect(screen.queryByText("Shop dresser")).toBeNull();
    });

    it("shows a placeholder for unpriced coming soon items and allows inquiries", async () => {
        renderAt("/shop/coming-soon");
        await screen.findByText("Raw table");
        expect(screen.getByText("Price TBD")).toBeTruthy();
        expect(screen.getByText("$45.50")).toBeTruthy();
        expect(screen.getAllByText("I want this!")).toHaveLength(2);
    });

    it.each(["/past-works", "/listing/Sold desk"])("hides price and inquiries for archived items at %s", async (path) => {
        renderAt(path);
        await screen.findByText("Sold desk");
        expect(screen.queryByText("$300.00")).toBeNull();
        expect(screen.queryByText("I want this!")).toBeNull();
    });

    it("features only available items on the home page", async () => {
        renderAt("/");
        await screen.findByText("Shop dresser");
        expect(screen.queryByText("Raw table")).toBeNull();
        expect(screen.queryByText("Sold desk")).toBeNull();
    });

    it.each([
        ["/shop/coming-soon", "Raw table", "Move to shop", "AVAILABLE"],
        ["/past-works", "Sold desk", "Return to shop", "AVAILABLE"],
        ["/shop", "Shop dresser", "Archive", "ARCHIVED"],
    ])("lets an admin move an item from %s", async (path, name, label, status) => {
        renderAt(path, true);
        await screen.findByText(name);
        fireEvent.click(screen.getAllByText(label)[0]);
        fireEvent.click(await screen.findByText("Confirm"));
        await waitFor(() => expect(writes()).toHaveLength(1));
        expect(writes()[0]).toMatchObject({ method: "patch", data: { status } });
        expect(writes()[0].url).toContain(`/inventory/${name}/status`);
    });

    it.each([["", 0], ["79.95", 79.95]])("saves a coming soon price of '%s' as a number", async (typed, price) => {
        const { container } = renderAt("/shop/coming-soon", true);
        await screen.findByText("Raw table");
        const editButtons = container.querySelectorAll(".tabler-icon-pencil");
        fireEvent.click(editButtons[0].closest("button")!);
        fireEvent.change(await screen.findByLabelText(/Name/), { target: { value: "Renamed" } });
        fireEvent.change(screen.getByLabelText(/Price/), { target: { value: typed } });
        fireEvent.click(screen.getByText("Save listing!"));
        await waitFor(() => expect(writes()).toHaveLength(1));
        expect(writes()[0].data).toMatchObject({ name: "Renamed", price });

        await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
        fireEvent.click(editButtons[0].closest("button")!);
        expect((await screen.findByLabelText<HTMLInputElement>(/Name/)).value).toBe("Renamed");
        expect(screen.getByText("Save listing!")).toBeTruthy();
    });
});
