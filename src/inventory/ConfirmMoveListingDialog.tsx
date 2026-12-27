import { Button, Group, Modal, Stack, Text } from "@mantine/core";
import { useState } from "react";
import { useQueryClient } from "react-query";
import { CacheKeys } from "../domain/services/CacheKeys";
import { InventorySvc } from "../domain/services/InventorySvc";
import { InventoryItem } from "../domain/types/InventoryItem";
import { ISectionMove } from "./sections";

export interface IConfirmMoveListingDialogProps {
    opened: boolean;
    onClose: () => void;
    item: InventoryItem;
    move: ISectionMove;
}

export const ConfirmMoveListingDialog = ({ opened, onClose, item, move }: IConfirmMoveListingDialogProps): JSX.Element => {
    const queryClient = useQueryClient();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<Error>();

    const close = () => {
        setError(undefined);
        onClose();
    };

    const moveItem = async () => {
        setIsLoading(true);
        setError(undefined);
        try {
            await new InventorySvc().setStatus(item.id!, move.to).execute();
            queryClient.invalidateQueries({ queryKey: CacheKeys.Inventory });
            close();
        } catch (e) {
            setError(e instanceof Error ? e : new Error(String(e)));
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Modal opened={opened} onClose={close} title={`${move.label}: ${item.name}`} centered>
            <Stack>
                <Text>{move.description}</Text>
                {error && <Text c="red">{error.message}</Text>}
                <Group justify="flex-end">
                    <Button variant="default" onClick={close}>Cancel</Button>
                    <Button loading={isLoading} onClick={moveItem}>Confirm</Button>
                </Group>
            </Stack>
        </Modal>
    );
};
