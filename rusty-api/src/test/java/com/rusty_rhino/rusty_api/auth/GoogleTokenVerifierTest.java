package com.rusty_rhino.rusty_api.auth;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.security.KeyPair;
import java.security.interfaces.RSAPublicKey;
import java.time.Instant;
import java.util.Date;
import java.util.function.Consumer;

import org.junit.jupiter.api.Test;
import org.springframework.security.oauth2.jwt.BadJwtException;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;

import io.jsonwebtoken.JwtBuilder;
import io.jsonwebtoken.Jwts;

class GoogleTokenVerifierTest {
    private static final String CLIENT_ID = "test-client.apps.googleusercontent.com";
    private static final KeyPair GOOGLE_KEYS = Jwts.SIG.RS256.keyPair().build();
    private static final KeyPair OTHER_KEYS = Jwts.SIG.RS256.keyPair().build();

    private final GoogleTokenVerifier verifier = verifier(CLIENT_ID);

    private static GoogleTokenVerifier verifier(String clientId) {
        return new GoogleTokenVerifier(clientId,
                NimbusJwtDecoder.withPublicKey((RSAPublicKey) GOOGLE_KEYS.getPublic()).build());
    }

    private static String token(KeyPair keys, Consumer<JwtBuilder> changes) {
        JwtBuilder builder = Jwts.builder()
                .issuer("https://accounts.google.com")
                .audience().add(CLIENT_ID).and()
                .expiration(Date.from(Instant.now().plusSeconds(3600)))
                .claim("email", "admin@example.com")
                .claim("email_verified", true)
                .claim("name", "Admin");
        changes.accept(builder);
        return builder.signWith(keys.getPrivate()).compact();
    }

    private void assertRejected(String token) {
        assertThrows(BadJwtException.class, () -> verifier.verify(token));
    }

    @Test
    void acceptsValidToken() {
        assertEquals(new GoogleUser("admin@example.com", "Admin"), verifier.verify(token(GOOGLE_KEYS, b -> { })));
    }

    @Test
    void rejectsTokensThatFailAnyCheck() {
        assertRejected(token(OTHER_KEYS, b -> { }));
        assertRejected(token(GOOGLE_KEYS, b -> b.issuer("https://evil.example.com")));
        assertRejected(token(GOOGLE_KEYS, b -> b.audience().clear().add("another-app").and()));
        assertRejected(token(GOOGLE_KEYS, b -> b.expiration(Date.from(Instant.now().minusSeconds(3600)))));
        assertRejected(token(GOOGLE_KEYS, b -> b.claim("email_verified", false)));
        assertRejected(token(GOOGLE_KEYS, b -> b.claim("email_verified", null)));
        assertRejected("not-a-token");
        assertRejected(null);
    }

    @Test
    void rejectsEverythingWhenClientIdIsMissing() {
        assertThrows(BadJwtException.class, () -> verifier("").verify(token(GOOGLE_KEYS, b -> { })));
    }
}
