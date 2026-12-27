import { useMemo } from "react";
import { Listing } from "./Listing";
import { InventorySvc } from "../domain/services/InventorySvc";
import { Button, Group, SimpleGrid, Skeleton, Text, Title, Stack } from "@mantine/core";
import { IconArrowLeft, IconArrowRight } from "@tabler/icons-react";
import { Link } from "react-router-dom";
import { useApiRequest } from "../domain/services/ApiRequest";
import { AddListing } from "./AddListing";
import { useAuth } from "../auth/useAuth";
import { InventoryStatus } from "../domain/types/InventoryItem";
import { sections } from "./sections";

export const Inventory = ({ status }: { status: InventoryStatus }): JSX.Element => {
    const section = sections[status];
    const cols = section.compact ? { base: 2, sm: 3, md: 4 } : { base: 1, sm: 2, md: 3 };
    const { isAdmin } = useAuth();
    const inventorySvc = useMemo(() => {
        return new InventorySvc();
    }, []);

    const { data, isLoading, isError } = useApiRequest(inventorySvc.getInventory());

    const inventory = useMemo(() => {
        return (data ?? []).filter((item) => item.status === status);
    }, [data, status])

    return (
        <>
            <Group justify="space-between" mb="xl">
                <Title order={1}>{section.title}</Title>
                {status === InventoryStatus.Available &&
                    <Button component={Link} to={sections[InventoryStatus.ComingSoon].path} variant="light" radius="xl" rightSection={<IconArrowRight size={16} />}>
                        Coming soon...
                    </Button>}
                {status === InventoryStatus.ComingSoon &&
                    <Button component={Link} to={sections[InventoryStatus.Available].path} variant="subtle" leftSection={<IconArrowLeft size={16} />}>
                        Back to Shop
                    </Button>}
            </Group>
            {isLoading && <SimpleGrid cols={cols}>{[0, 1, 2].map((i) => <Skeleton key={i} height={section.compact ? 260 : 360} radius="lg" />)}</SimpleGrid>}
            {!isLoading && !isError && inventory.length == 0 && <Stack align="center" py={60}><Text c="dimmed">{section.emptyMessage}</Text></Stack>}
            {!isLoading && isError && <Stack align="center" py={60}><Text c="red">Something went wrong loading this page. Please try again.</Text></Stack>}
            {!isLoading && !isError && <SimpleGrid cols={cols} spacing={section.compact ? "md" : "lg"}>
                {
                    inventory.map((item) => {
                        return (
                            <Listing item={item} section={section} key={item.id!.toString()} />
                        )
                    }
                    )
                }
                {isAdmin && section.allowsAdding && <AddListing section={section}></AddListing>}
            </SimpleGrid>}
        </>
    );
}