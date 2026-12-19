package com.yr.recipemanager.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletRequestWrapper;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.Enumeration;

/**
 * ה-security-service מקודד (URL-encode) את הכותרת X-User-Name כדי שתעבור בבטחה
 * (HTTP headers לא תומכים ב-UTF-8). כאן מפענחים אותה בחזרה, כך שכל הקונטרולרים
 * יקבלו את שם המשתמש האמיתי — כולל שמות בעברית.
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
public class UserNameHeaderFilter extends OncePerRequestFilter {

    private static final String HEADER = "X-User-Name";

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {

        String raw = request.getHeader(HEADER);
        if (raw == null) {
            chain.doFilter(request, response);
            return;
        }

        final String decoded = URLDecoder.decode(raw, StandardCharsets.UTF_8);
        HttpServletRequestWrapper wrapper = new HttpServletRequestWrapper(request) {
            @Override
            public String getHeader(String name) {
                if (HEADER.equalsIgnoreCase(name)) {
                    return decoded;
                }
                return super.getHeader(name);
            }

            // @RequestHeader קורא דרך getHeaders (רבים) — חייבים לדרוס גם אותו
            @Override
            public Enumeration<String> getHeaders(String name) {
                if (HEADER.equalsIgnoreCase(name)) {
                    return Collections.enumeration(Collections.singletonList(decoded));
                }
                return super.getHeaders(name);
            }
        };
        chain.doFilter(wrapper, response);
    }
}
