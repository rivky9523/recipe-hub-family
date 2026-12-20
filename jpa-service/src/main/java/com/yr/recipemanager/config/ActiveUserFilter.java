package com.yr.recipemanager.config;

import com.yr.recipemanager.repository.UserRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * ההתחברות (JWT) תקפה 7 ימים. כדי שחסימה או מחיקה של משתמש ישפיעו מיד,
 * כל בקשה בודקת שהמשתמש עדיין קיים ולא חסום — אחרת 401, והאתר מחזיר אותו למסך הכניסה.
 * רץ אחרי UserNameHeaderFilter, שמפענח את שם המשתמש.
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 10)
public class ActiveUserFilter extends OncePerRequestFilter {

    private final UserRepository userRepository;

    public ActiveUserFilter(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return request.getHeader("X-User-Name") == null || !request.getRequestURI().startsWith("/api/");
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        boolean active = userRepository.findByUsername(request.getHeader("X-User-Name"))
                .map(u -> !u.isBlockedUser())
                .orElse(false);
        if (!active) {
            response.sendError(HttpServletResponse.SC_UNAUTHORIZED);
            return;
        }
        chain.doFilter(request, response);
    }
}
