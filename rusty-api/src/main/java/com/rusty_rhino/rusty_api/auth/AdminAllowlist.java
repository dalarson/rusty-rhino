package com.rusty_rhino.rusty_api.auth;

import java.util.Arrays;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import lombok.extern.slf4j.Slf4j;

@Slf4j
@Component
public class AdminAllowlist {

    private final Set<String> emails;

    public AdminAllowlist(@Value("${auth.admin.emails:}") String emails) {
        this.emails = Arrays.stream(emails.split(","))
                .map(AdminAllowlist::normalize)
                .filter(email -> !email.isEmpty())
                .collect(Collectors.toUnmodifiableSet());
        if (this.emails.isEmpty()) {
            log.warn("ADMIN_EMAILS is not set; nobody can sign in");
        } else {
            log.info("Loaded {} admin email(s)", this.emails.size());
        }
    }

    public boolean contains(String email) {
        return email != null && emails.contains(normalize(email));
    }

    private static String normalize(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
