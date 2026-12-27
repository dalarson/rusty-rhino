package com.rusty_rhino.rusty_api.models;

public enum InventoryStatus {
    AVAILABLE,
    COMING_SOON,
    ARCHIVED;

    public boolean canMoveTo(InventoryStatus target) {
        return switch (this) {
            case COMING_SOON, ARCHIVED -> target == AVAILABLE;
            case AVAILABLE -> target == ARCHIVED;
        };
    }
}
