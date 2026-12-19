package com.yr.recipemanager.config;

import org.junit.jupiter.api.Test;
import org.springframework.boot.SpringApplication;
import org.springframework.mock.env.MockEnvironment;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import static org.assertj.core.api.Assertions.assertThat;

class CloudConfigTest {

    @Test
    void databaseUrl_isConvertedToJdbcSettings() {
        MockEnvironment env = new MockEnvironment().withProperty("DATABASE_URL",
                "postgresql://neon_user:p%40ss@ep-cool-1.eu-central-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require");
        new DatabaseUrlEnvironmentPostProcessor().postProcessEnvironment(env, new SpringApplication());

        assertThat(env.getProperty("spring.datasource.url"))
                .isEqualTo("jdbc:postgresql://ep-cool-1.eu-central-1.aws.neon.tech:5432/neondb?sslmode=require");
        assertThat(env.getProperty("spring.datasource.username")).isEqualTo("neon_user");
        assertThat(env.getProperty("spring.datasource.password")).isEqualTo("p@ss");
    }

    private int statusFor(InternalKeyFilter filter, String uri, String key) throws Exception {
        MockHttpServletRequest req = new MockHttpServletRequest("GET", uri);
        if (key != null) req.addHeader("X-Internal-Key", key);
        MockHttpServletResponse res = new MockHttpServletResponse();
        filter.doFilter(req, res, new MockFilterChain());
        return res.getStatus();
    }

    @Test
    void internalKey_blocksRequestsWithoutTheRightKey() throws Exception {
        InternalKeyFilter filter = new InternalKeyFilter("s3cret");
        assertThat(statusFor(filter, "/api/recipes", null)).isEqualTo(403);
        assertThat(statusFor(filter, "/internal/users/admin", "wrong")).isEqualTo(403);
        assertThat(statusFor(filter, "/api/recipes", "s3cret")).isEqualTo(200);
        assertThat(statusFor(filter, "/actuator/health", null)).isEqualTo(200);
    }

    @Test
    void internalKey_whenNotConfigured_allowsEverything() throws Exception {
        assertThat(statusFor(new InternalKeyFilter(""), "/api/recipes", null)).isEqualTo(200);
    }
}
