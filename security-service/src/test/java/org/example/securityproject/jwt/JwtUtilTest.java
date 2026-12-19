package org.example.securityproject.jwt;

import io.jsonwebtoken.JwtException;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JwtUtilTest {

    private static final String SECRET = "test-secret-key-that-is-long-enough-32b+";
    private final JwtUtil jwtUtil = new JwtUtil(SECRET, 3_600_000L);

    @Test
    void generateAndParse_roundTrip() {
        String token = jwtUtil.generateToken("alice", "ROLE_ADMIN");

        assertThat(jwtUtil.getUsername(token)).isEqualTo("alice");
        assertThat(jwtUtil.getRole(token)).isEqualTo("ROLE_ADMIN");
    }

    @Test
    void tamperedToken_isRejected() {
        String token = jwtUtil.generateToken("alice", "ROLE_USER");
        String tampered = token.substring(0, token.length() - 2) + "xx";

        assertThatThrownBy(() -> jwtUtil.extractClaims(tampered))
                .isInstanceOf(JwtException.class);
    }

    @Test
    void tokenSignedWithDifferentKey_isRejected() {
        JwtUtil other = new JwtUtil("a-completely-different-secret-key-32bytes+", 3_600_000L);
        String foreignToken = other.generateToken("mallory", "ROLE_ADMIN");

        assertThatThrownBy(() -> jwtUtil.extractClaims(foreignToken))
                .isInstanceOf(JwtException.class);
    }

    @Test
    void expiredToken_isRejected() {
        JwtUtil shortLived = new JwtUtil(SECRET, -1000L); // כבר פג
        String expired = shortLived.generateToken("alice", "ROLE_USER");

        assertThatThrownBy(() -> jwtUtil.extractClaims(expired))
                .isInstanceOf(JwtException.class);
    }
}
