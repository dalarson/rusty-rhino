package com.rusty_rhino.rusty_api.controllers;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import com.rusty_rhino.rusty_api.auth.JwtUtil;
import com.rusty_rhino.rusty_api.models.InventoryItem;
import com.rusty_rhino.rusty_api.models.InventoryStatus;
import com.rusty_rhino.rusty_api.repository.InventoryRepository;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:status;MODE=PostgreSQL",
        "spring.datasource.username=sa",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "auth.admin.emails=owner@example.com"
})
@AutoConfigureMockMvc
class InventoryStatusTest {
    @Autowired
    private MockMvc mvc;
    @Autowired
    private JwtUtil jwtUtil;
    @Autowired
    private InventoryRepository repo;

    private UUID itemWith(InventoryStatus status) {
        InventoryItem item = new InventoryItem();
        item.setName("Dresser");
        item.setStatus(status);
        return repo.save(item).getId();
    }

    private InventoryStatus statusOf(UUID id) {
        return repo.findById(id).orElseThrow().getStatus();
    }

    private ResultActions asAdmin(MockHttpServletRequestBuilder request, String json) throws Exception {
        return mvc.perform(request
                .header("Authorization", "Bearer " + jwtUtil.generateToken("owner@example.com"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(json));
    }

    private ResultActions move(UUID id, String target) throws Exception {
        return asAdmin(patch("/inventory/" + id + "/status"), "{\"status\":\"" + target + "\"}");
    }

    @ParameterizedTest
    @CsvSource(delimiter = '|', quoteCharacter = '`', value = {
            "{\"name\":\"Desk\"} | AVAILABLE",
            "{\"name\":\"Desk\",\"status\":null} | AVAILABLE",
            "{\"name\":\"Desk\",\"status\":\"COMING_SOON\"} | COMING_SOON"
    })
    void createUsesRequestedStatusOrDefaultsToAvailable(String json, InventoryStatus expected) throws Exception {
        String id = asAdmin(put("/inventory"), json).andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        assertEquals(expected, statusOf(UUID.fromString(id)));
    }

    @ParameterizedTest
    @CsvSource({
            "COMING_SOON, AVAILABLE, 200",
            "AVAILABLE, ARCHIVED, 200",
            "ARCHIVED, AVAILABLE, 200",
            "COMING_SOON, ARCHIVED, 409",
            "AVAILABLE, COMING_SOON, 409",
            "ARCHIVED, COMING_SOON, 409"
    })
    void onlyAllowedMovesChangeStatus(InventoryStatus from, InventoryStatus to, int expected) throws Exception {
        UUID id = itemWith(from);
        move(id, to.name()).andExpect(status().is(expected));
        assertEquals(expected == 200 ? to : from, statusOf(id));
    }

    @Test
    void invalidMovesAreRejected() throws Exception {
        UUID id = itemWith(InventoryStatus.AVAILABLE);
        move(id, "LOST").andExpect(status().isBadRequest());
        asAdmin(patch("/inventory/" + id + "/status"), "{}").andExpect(status().isBadRequest());
        move(UUID.randomUUID(), "ARCHIVED").andExpect(status().isNotFound());
    }

    @Test
    void visitorsCannotMoveItems() throws Exception {
        UUID id = itemWith(InventoryStatus.AVAILABLE);
        mvc.perform(patch("/inventory/" + id + "/status")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"status\":\"ARCHIVED\"}")).andExpect(status().isUnauthorized());
        assertEquals(InventoryStatus.AVAILABLE, statusOf(id));
    }

    @Test
    void editingDoesNotChangeStatus() throws Exception {
        UUID id = itemWith(InventoryStatus.ARCHIVED);
        asAdmin(patch("/inventory/" + id), "{\"name\":\"Renamed\"}").andExpect(status().isOk());
        assertEquals(InventoryStatus.ARCHIVED, statusOf(id));
    }

    @ParameterizedTest
    @CsvSource({ "AVAILABLE, 201", "COMING_SOON, 201", "ARCHIVED, 409" })
    void inquiriesAreRejectedOnlyForArchivedItems(InventoryStatus itemStatus, int expected) throws Exception {
        mvc.perform(post("/interest")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\"Ann\",\"email\":\"ann@example.com\",\"inventoryItemId\":\""
                        + itemWith(itemStatus) + "\"}")).andExpect(status().is(expected));
    }
}
