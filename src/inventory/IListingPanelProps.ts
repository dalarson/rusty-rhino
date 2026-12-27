import { InventoryItem } from "../domain/types/InventoryItem";
import { ISection } from "./sections";

export interface IListingPanelProps {
    isOpen: boolean;
    onDismiss: () => void;
    item?: InventoryItem;
    section: ISection;
}