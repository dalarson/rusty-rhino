package com.rusty_rhino.rusty_api.auth;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.oauth2.jwt.BadJwtException;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import lombok.AllArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@AllArgsConstructor
@RequestMapping("/auth")
public class AuthController {

    private final GoogleTokenVerifier googleTokenVerifier;
    private final AdminAllowlist allowlist;
    private final JwtUtil jwtUtil;

    @PostMapping("/google")
    public ResponseEntity<?> login(@RequestBody GoogleLoginRequest request) {
        GoogleUser user;
        try {
            user = googleTokenVerifier.verify(request.credential());
        } catch (BadJwtException e) {
            log.warn("Rejected Google credential: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid Google credential");
        } catch (JwtException e) {
            log.error("Could not verify Google credential", e);
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body("Could not reach Google");
        }

        if (!allowlist.contains(user.email())) {
            log.warn("Google account is not an allowed admin: {}", user.email());
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Account is not authorized");
        }
        log.info("Successful login for user: {}", user.email());
        return ResponseEntity.ok(new LoginResponse(jwtUtil.generateToken(user.email()), user.name()));
    }
}
