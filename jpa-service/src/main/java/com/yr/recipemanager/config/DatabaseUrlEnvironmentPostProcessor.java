package com.yr.recipemanager.config;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.env.EnvironmentPostProcessor;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.MapPropertySource;

import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

/**
 * מאפשר להגדיר את מסד הנתונים במשתנה אחד, DATABASE_URL, בפורמט שספקי ענן נותנים
 * (למשל Neon: postgresql://user:password@host/dbname?sslmode=require),
 * וממיר אותו להגדרות ה-JDBC של Spring.
 */
public class DatabaseUrlEnvironmentPostProcessor implements EnvironmentPostProcessor {

    @Override
    public void postProcessEnvironment(ConfigurableEnvironment env, SpringApplication application) {
        String raw = env.getProperty("DATABASE_URL");
        if (raw == null || raw.isBlank()) {
            return;
        }
        URI uri = URI.create(raw.trim().replaceFirst("^postgres(ql)?://", "http://"));
        Map<String, Object> props = new HashMap<>();
        // channel_binding (מופיע בכתובות של Neon) אינו פרמטר של דרייבר ה-JDBC — מסירים אותו
        String rawQuery = uri.getRawQuery() == null ? "" : uri.getRawQuery()
                .replaceAll("(^|&)channel_binding=[^&]*", "").replaceAll("^&", "");
        String query = rawQuery.isEmpty() ? "" : "?" + rawQuery;
        int port = uri.getPort() == -1 ? 5432 : uri.getPort();
        props.put("spring.datasource.url", "jdbc:postgresql://" + uri.getHost() + ":" + port + uri.getRawPath() + query);
        String userInfo = uri.getRawUserInfo();
        if (userInfo != null) {
            String[] parts = userInfo.split(":", 2);
            props.put("spring.datasource.username", URLDecoder.decode(parts[0], StandardCharsets.UTF_8));
            if (parts.length > 1) {
                props.put("spring.datasource.password", URLDecoder.decode(parts[1], StandardCharsets.UTF_8));
            }
        }
        env.getPropertySources().addFirst(new MapPropertySource("databaseUrl", props));
    }
}
