package com.rusty_rhino.rusty_api.auth;

import java.util.Collection;
import java.util.Set;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.jwt.BadJwtException;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtClaimValidator;
import org.springframework.security.oauth2.jwt.JwtTimestampValidator;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.stereotype.Component;

import lombok.extern.slf4j.Slf4j;

/** Verifies the ID token that Google's sign-in button returns to the browser. */
@Slf4j
@Component
public class GoogleTokenVerifier {

    private static final String JWK_SET_URI = "https://www.googleapis.com/oauth2/v3/certs";
    private static final Set<String> ISSUERS = Set.of("https://accounts.google.com", "accounts.google.com");

    private final String clientId;
    private final NimbusJwtDecoder decoder;

    @Autowired
    public GoogleTokenVerifier(@Value("${auth.google.client-id:}") String clientId) {
        this(clientId, NimbusJwtDecoder.withJwkSetUri(JWK_SET_URI).build());
    }

    GoogleTokenVerifier(String clientId, NimbusJwtDecoder decoder) {
        this.clientId = clientId.trim();
        this.decoder = decoder;
        decoder.setJwtValidator(new DelegatingOAuth2TokenValidator<Jwt>(
                new JwtTimestampValidator(),
                new JwtClaimValidator<Object>("iss", iss -> iss != null && ISSUERS.contains(iss.toString())),
                new JwtClaimValidator<Object>("aud", aud -> aud instanceof Collection<?> values
                        && values.contains(this.clientId)),
                new JwtClaimValidator<Object>("email_verified", verified -> verified != null
                        && Boolean.parseBoolean(verified.toString()))));
        if (this.clientId.isEmpty()) {
            log.warn("GOOGLE_CLIENT_ID is not set; nobody can sign in");
        }
    }

    /**
     * @throws BadJwtException if the token is not a valid Google ID token for this app
     * @throws org.springframework.security.oauth2.jwt.JwtException if Google's keys cannot be fetched
     */
    public GoogleUser verify(String idToken) {
        if (clientId.isEmpty()) {
            throw new BadJwtException("Google sign-in is not configured");
        }
        if (idToken == null || idToken.isBlank()) {
            throw new BadJwtException("Missing Google credential");
        }
        Jwt jwt = decoder.decode(idToken);
        String email = jwt.getClaimAsString("email");
        String name = jwt.getClaimAsString("name");
        return new GoogleUser(email, name == null || name.isBlank() ? email : name);
    }
}
