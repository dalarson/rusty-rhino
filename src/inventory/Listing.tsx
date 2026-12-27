import { ActionIcon, Button, Card, Group, Image, Text } from "@mantine/core";
import { InventoryItem } from "../domain/types/InventoryItem";
import { IconPencil, IconX } from "@tabler/icons-react";
import { useAuth } from "../auth/useAuth";
import { useDisclosure } from "@mantine/hooks";
import { ConfirmDeleteListingDialog } from "./ConfirmDeleteListingDialog";
import { ListingPanel } from "./ListingPanel";
import { ConfirmMoveListingDialog } from "./ConfirmMoveListingDialog";
import { ItemPrice } from "./ItemPrice";
import { ISection } from "./sections";
import { PostInquiryPanel } from "../inquiries/PostInquiryPanel";
import { getPhotos } from "../utils/photos";
import Fallback from "../../resources/img/fallback.png";
import { useNavigate } from "react-router-dom";

export interface IListingProps {
    item: InventoryItem,
    section: ISection,
}

export const Listing = ({ item, section }: IListingProps): JSX.Element => {

    const { isAdmin } = useAuth();
    const navigate = useNavigate();
    const [deleteDialogOpened, { toggle: toggleDeleteDialog }] = useDisclosure(false);
    const [editPanelOpened, { toggle: toggleEditPanel }] = useDisclosure(false);
    const [moveDialogOpened, { toggle: toggleMoveDialog }] = useDisclosure(false);
    const [postInquiryOpened, { toggle: togglePostInquiry }] = useDisclosure(false);

    return (
        <>
            <Card className="lift-card" shadow={'xs'} padding={'md'} radius={'lg'} withBorder >
                <Card.Section>
                    {isAdmin &&
                        <Group justify="left" style={{ padding: "4px", position: 'relative', zIndex: 1 }}>
                            <ActionIcon onClick={(e) => { e.stopPropagation(); toggleDeleteDialog(); }} color="red">
                                <IconX></IconX>
                            </ActionIcon>
                            <ActionIcon onClick={(e) => { e.stopPropagation(); toggleEditPanel(); }} color="yellow">
                                <IconPencil></IconPencil>
                            </ActionIcon>
                        </Group>}
                    <Image
                        src={getPhotos(item)[0]}
                        fallbackSrc={Fallback}
                        width={"auto"}
                        style={{ 
                            marginTop: isAdmin ? "-36px" : "0", 
                            cursor: 'pointer',
                            display: 'block'
                        }}
                        fit={"contain"}
                        onClick={() => navigate(`/listing/${item.id}`)}
                    />
                </Card.Section>
                <Group justify="space-between" mt="md" mb="xs">
                    <Text fw={500}>{item.name}</Text>
                    <ItemPrice price={item.price} section={section} />
                </Group>

                <Text size="sm" c="dimmed" lineClamp={section.compact ? 2 : undefined}>
                    {item.description}
                </Text>

                {section.allowsInquiries &&
                    <Button fullWidth mt="md" radius="xl" onClick={togglePostInquiry}>
                        I want this!
                    </Button>}
                {isAdmin &&
                    <Button fullWidth mt="xs" radius="xl" variant="default" onClick={toggleMoveDialog}>
                        {section.move.label}
                    </Button>}
            </Card>
            <ConfirmDeleteListingDialog opened={deleteDialogOpened} item={item} onClose={toggleDeleteDialog}></ConfirmDeleteListingDialog>
            <ConfirmMoveListingDialog opened={moveDialogOpened} item={item} move={section.move} onClose={toggleMoveDialog} />
            <ListingPanel item={item} section={section} isOpen={editPanelOpened} onDismiss={toggleEditPanel} ></ListingPanel>
            {section.allowsInquiries && <PostInquiryPanel listingId={item.id!} isOpen={postInquiryOpened} onDismiss={togglePostInquiry}></PostInquiryPanel>}
        </>
    )
}