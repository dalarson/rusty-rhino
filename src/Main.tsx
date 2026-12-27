import { AppShell, Group, Container } from "@mantine/core";
import { Header } from "./header/Header";
import { Inventory } from "./inventory/Inventory";
import { Inquiries } from "./inquiries/Inquiries";
import { InquiryDetails } from "./inquiries/InquiryDetails";
import { ListingDetails } from "./inventory/ListingDetails";
import { useAuth } from "./auth/useAuth";
import { RequireAdmin } from "./auth/RequireAdmin";
import { Landing } from "./landing/Landing";
import { InventoryStatus } from "./domain/types/InventoryItem";
import { sections } from "./inventory/sections";
import { BrowserRouter, Routes, Route, Link, useLocation } from "react-router-dom";

const links = [
    { to: "/", label: "Home" },
    { to: "/shop", label: "Shop" },
    { to: "/past-works", label: "Past Works" },
];

const Navigation = () => {
    const { isAdmin } = useAuth();
    const location = useLocation();
    const all = isAdmin ? [...links, { to: "/inquiries", label: "Inquiries" }] : links;

    return (
        <Group gap="lg" className="site-nav">
            {all.map((l) => (
                <Link key={l.to} to={l.to} className="nav-link" data-active={location.pathname === l.to || (l.to === "/shop" && location.pathname.startsWith("/shop/"))}>
                    {l.label}
                </Link>
            ))}
        </Group>
    );
};

const Page = ({ children }: { children: React.ReactNode }) => (
    <Container size="lg" py="xl" className="fade-up">{children}</Container>
);

export const Main = (): JSX.Element => {
    return (
        <BrowserRouter>
            <AppShell
                header={{ height: { base: 100, sm: 60 } }}
                padding={0}
            >
                <AppShell.Header className="site-header">
                    <Header title={"Rusty Rhino"} tabs={<Navigation />} />
                </AppShell.Header>
                <AppShell.Main>
                    <Routes>
                        <Route path="/" element={<Landing />} />
                        {Object.values(InventoryStatus).map((status) => (
                            <Route
                                key={status}
                                path={sections[status].path}
                                element={<Page key={status}><Inventory status={status} /></Page>}
                            />
                        ))}
                        <Route path="/listing/:id" element={<Page><ListingDetails /></Page>} />
                        <Route path="/inquiries" element={<RequireAdmin><Page><Inquiries /></Page></RequireAdmin>} />
                        <Route path="/inquiries/:id" element={<RequireAdmin><Page><InquiryDetails /></Page></RequireAdmin>} />
                    </Routes>
                </AppShell.Main>
            </AppShell>
        </BrowserRouter>
    );
}