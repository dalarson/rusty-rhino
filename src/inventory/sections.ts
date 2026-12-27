import { InventoryStatus } from "../domain/types/InventoryItem";

export interface ISectionMove {
    to: InventoryStatus;
    label: string;
    description: string;
}

export interface ISection {
    status: InventoryStatus;
    path: string;
    title: string;
    emptyMessage: string;
    backLabel: string;
    allowsInquiries: boolean;
    showsPrice: boolean;
    /** Shown in place of the price when an item doesn't have one. */
    missingPriceLabel?: string;
    allowsAdding: boolean;
    compact: boolean;
    move: ISectionMove;
}

export const sections: Record<InventoryStatus, ISection> = {
    [InventoryStatus.Available]: {
        status: InventoryStatus.Available,
        path: "/shop",
        title: "The Shop",
        emptyMessage: "Nothing in the shop right now. Check back soon!",
        backLabel: "Back to Shop",
        allowsInquiries: true,
        showsPrice: true,
        allowsAdding: true,
        compact: false,
        move: {
            to: InventoryStatus.Archived,
            label: "Archive",
            description: "It will leave the shop and appear in Past Works, without a price or inquiries.",
        },
    },
    [InventoryStatus.ComingSoon]: {
        status: InventoryStatus.ComingSoon,
        path: "/shop/coming-soon",
        title: "Coming Soon",
        emptyMessage: "Nothing in the workshop right now. Check back soon!",
        backLabel: "Back to Coming Soon",
        allowsInquiries: true,
        showsPrice: true,
        missingPriceLabel: "Price TBD",
        allowsAdding: true,
        compact: true,
        move: {
            to: InventoryStatus.Available,
            label: "Move to shop",
            description: "It will leave Coming Soon and be listed in the shop.",
        },
    },
    [InventoryStatus.Archived]: {
        status: InventoryStatus.Archived,
        path: "/past-works",
        title: "Past Works",
        emptyMessage: "No past works to show yet. Check back soon!",
        backLabel: "Back to Past Works",
        allowsInquiries: false,
        showsPrice: false,
        allowsAdding: false,
        compact: false,
        move: {
            to: InventoryStatus.Available,
            label: "Return to shop",
            description: "It will leave Past Works and be listed in the shop again.",
        },
    },
};
