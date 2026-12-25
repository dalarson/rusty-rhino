package com.rusty_rhino.rusty_api.auth;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.oauth2.jwt.BadJwtException;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import com.jayway.jsonpath.JsonPath;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:auth;MODE=PostgreSQL",
        "spring.datasource.username=sa",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "auth.admin.emails= Owner@Example.com , mom@example.com"
})
@AutoConfigureMockMvc
class AuthFlowTest {
    @Autowired
    private MockMvc mvc;
    @Autowired
    private JwtUtil jwtUtil;
    @MockitoBean
    private GoogleTokenVerifier verifier;

    private ResultActions login() throws Exception {
        return mvc.perform(post("/auth/google")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"credential\":\"google-token\"}"));
    }

    private ResultActions getInquiries(String token) throws Exception {
        return mvc.perform(get("/interest").header("Authorization", "Bearer " + token));
    }

    @Test
    void allowedAccountCanSignInAndUseAdminEndpoints() throws Exception {
        when(verifier.verify("google-token")).thenReturn(new GoogleUser("owner@example.com", "Owner"));

        String body = login().andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Owner"))
                .andReturn().getResponse().getContentAsString();

        getInquiries(JsonPath.read(body, "$.token")).andExpect(status().isOk());
    }

    @Test
    void otherGoogleAccountIsForbidden() throws Exception {
        when(verifier.verify("google-token")).thenReturn(new GoogleUser("stranger@example.com", "Stranger"));

        login().andExpect(status().isForbidden()).andExpect(content().string("Account is not authorized"));
    }

    @Test
    void unverifiableCredentialIsRejected() throws Exception {
        when(verifier.verify("google-token")).thenThrow(new BadJwtException("bad"));
        login().andExpect(status().isUnauthorized());
    }

    @Test
    void googleOutageIsNotReportedAsABadCredential() throws Exception {
        when(verifier.verify("google-token")).thenThrow(new JwtException("keys unavailable"));
        login().andExpect(status().isServiceUnavailable());
    }

    @Test
    void sessionForAccountNoLongerAllowedIsRejected() throws Exception {
        getInquiries(jwtUtil.generateToken("removed@example.com")).andExpect(status().isUnauthorized());
    }

    @Test
    void visitorsCanOnlyUsePublicEndpoints() throws Exception {
        mvc.perform(get("/inventory")).andExpect(status().isOk());
        mvc.perform(get("/interest")).andExpect(status().isUnauthorized());
    }

    @Test
    void emptyAllowlistAllowsNobody() {
        AdminAllowlist empty = new AdminAllowlist(" , ");
        assertFalse(empty.contains(""));
        assertFalse(empty.contains("owner@example.com"));
    }
}
