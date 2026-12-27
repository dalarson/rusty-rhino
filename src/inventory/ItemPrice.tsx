import { Badge } from "@mantine/core";
import { formatPrice } from "../utils/formatPrice";
import { ISection } from "./sections";

export const ItemPrice = ({ price, section }: { price: number; section: ISection }): JSX.Element | null => {
    if (!section.showsPrice) return null;
    const label = price > 0 ? formatPrice(price) : section.missingPriceLabel;
    return label ? <Badge color="rust" variant="light" size="lg" tt="none" style={{ flexShrink: 0 }}>{label}</Badge> : null;
};
