package com.yr.recipemanager.service;

import com.yr.recipemanager.dto.UserAuthDto;
import com.yr.recipemanager.entity.UserEntity;
import com.yr.recipemanager.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class InternalUserService {

    private static final Logger log = LoggerFactory.getLogger(InternalUserService.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public InternalUserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public UserAuthDto getAuthDetails(String username) {
        UserEntity user = userRepository.findByUsername(username)
                .orElseThrow(() -> {
                    log.warn("Auth lookup failed: user '{}' not found", username);
                    return new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found");
                });

        log.info("Returning auth details for user '{}'", username);
        return new UserAuthDto(user.getUsername(), user.getPassword(), user.getRoles(), user.isBlockedUser());
    }

    /** הרשמת משתמש חדש: מצפין את הסיסמה ושומר. ברירת מחדל ROLE_USER. */
    public void register(String username, String rawPassword, List<String> roles) {
        if (username == null || username.isBlank() || rawPassword == null || rawPassword.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Username and password are required");
        }
        // "admin " עם רווח היה נראה כמו המנהלת, אבל הוא משתמש אחר
        username = username.strip();
        if (username.length() > 50) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Username must be at most 50 characters");
        }
        if (userRepository.findByUsername(username).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Username already taken");
        }
        UserEntity user = new UserEntity();
        user.setUsername(username);
        user.setPassword(passwordEncoder.encode(rawPassword));
        user.setRoles(roles == null || roles.isEmpty() ? List.of("ROLE_USER") : roles);
        user.setCreatedAt(java.time.Instant.now());
        userRepository.save(user);
        log.info("Registered new user '{}'", username);
    }
}
