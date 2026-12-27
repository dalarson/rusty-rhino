import { ActionIcon, Card, Text, Center, Stack } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import { useDisclosure } from '@mantine/hooks';
import { ListingPanel } from "./ListingPanel";
import { ISection } from "./sections";

export const AddListing = ({ section }: { section: ISection }): JSX.Element => {

    const [opened, { open, close }] = useDisclosure(false);

    return (
        <>
            <Card shadow={'xs'} padding={'md'} radius={'md'} withBorder >
                <Stack justify="center" style={{
                    height: "100%"
                }}>
                    <Center>
                        <ActionIcon variant="filled" aria-label="Add" size={"input-xl"} onClick={open}>
                            <IconPlus style={{ width: '100%', height: '100%' }} stroke={1.5} />
                        </ActionIcon>
                    </Center>
                    <Text>Add new listing</Text>
                </Stack >
            </Card >
            <ListingPanel section={section} isOpen={opened} onDismiss={close}></ListingPanel>
        </>
    )
}