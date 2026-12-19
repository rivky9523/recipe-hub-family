package com.yr.recipemanager.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

/**
 * כשה-jpa-service חשוף לאינטרנט (למשל ב-Render החינמי), רק ה-security-service
 * מורשה לדבר איתו: כל בקשה חייבת לשאת את הכותרת X-Internal-Key עם המפתח הסודי המשותף.
 * בלי זה כל אחד היה יכול לשלוח X-User-Role: ROLE_ADMIN ישירות.
 * כשהמפתח לא מוגדר (docker-compose מקומי — השירות ממילא פנימי) הבדיקה כבויה.
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
public class InternalKeyFilter extends OncePerRequestFilter {

    static final String HEADER = "X-Internal-Key";

    private final byte[] expected;

    public InternalKeyFilter(@Value("${app.internal-key:}") String internalKey) {
        this.expected = internalKey.isBlank() ? null : internalKey.getBytes(StandardCharsets.UTF_8);
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        // בדיקת בריאות פתוחה — ה-hosting משתמש בה כדי לדעת שהשירות עלה
        return expected == null || request.getRequestURI().equals("/actuator/health");
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String given = request.getHeader(HEADER);
        // השוואה בזמן קבוע כדי לא לחשוף את המפתח דרך מדידת זמנים
        if (given == null || !MessageDigest.isEqual(expected, given.getBytes(StandardCharsets.UTF_8))) {
            response.sendError(HttpServletResponse.SC_FORBIDDEN);
            return;
        }
        chain.doFilter(request, response);
    }
}
