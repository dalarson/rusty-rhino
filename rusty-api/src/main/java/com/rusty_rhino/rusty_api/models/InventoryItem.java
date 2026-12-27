package com.rusty_rhino.rusty_api.models;

import java.util.List;
import java.util.UUID;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

@Entity
@Table(name = "inventory")
@Data
public class InventoryItem {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    private String name;
    private String description;
    private double price;
    @JdbcTypeCode(SqlTypes.ARRAY)
    private List<String> imgUrls = new java.util.ArrayList<>();
    // legacy fields, superseded by imgUrls
    private String imgUrl;
    @JdbcTypeCode(SqlTypes.ARRAY)
    private List<String> beforeImgUrls = new java.util.ArrayList<>();
    @JdbcTypeCode(SqlTypes.ARRAY)
    private List<String> afterImgUrls = new java.util.ArrayList<>();
    private boolean sold;
    private String type;
    @Enumerated(EnumType.STRING)
    private InventoryStatus status = InventoryStatus.AVAILABLE;
}
