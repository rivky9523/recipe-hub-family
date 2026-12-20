package org.example.securityproject.controller;

import org.example.securityproject.dto.UserLoginDto;
import org.example.securityproject.jwt.JwtUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.example.securityproject.config.JpaServiceClient;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.DisabledException;
import org.example.securityproject.service.RemoteUserDetailsService;
import org.springframework.security.authentication.InternalAuthenticationServiceException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private static final Logger log = LoggerFactory.getLogger(AuthController.class);

    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;
    private final RestTemplate restTemplate = new RestTemplate();
    private final JpaServiceClient jpa;

    public AuthController(AuthenticationManager authenticationManager,
                          JwtUtil jwtUtil,
                          JpaServiceClient jpa) {
        this.authenticationManager = authenticationManager;
        this.jwtUtil = jwtUtil;
        this.jpa = jpa;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody UserLoginDto req) {
        log.info("Login attempt for user '{}'", req.getUsername());
        try {
            String token = issueToken(req.getUsername(), req.getPassword());
            log.info("Login succeeded for user '{}'", req.getUsername());
            return ResponseEntity.ok(token);
        } catch (DisabledException e) {
            log.warn("Login refused for blocked user '{}'", req.getUsername());
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Account blocked");
        } catch (InternalAuthenticationServiceException e) {
            // שירות הנתונים לא ענה (למשל עוד מתעורר) — זו לא סיסמה שגויה
            log.warn("Login for user '{}' failed: user service unavailable: {}", req.getUsername(), e.getMessage());
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body("Service is starting, try again");
        } catch (AuthenticationException e) {
            log.warn("Login failed for user '{}': {}", req.getUsername(), e.getMessage());
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Login failed");
        }
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody UserLoginDto req) {
        log.info("Registration attempt for user '{}'", req.getUsername());
        Map<String, Object> body = Map.of(
                "username", req.getUsername() == null ? "" : req.getUsername(),
                "password", req.getPassword() == null ? "" : req.getPassword(),
                "roles", List.of("ROLE_USER"));
        try {
            // יצירת המשתמש ב-jpa-service (שם מתבצעת ההצפנה והשמירה)
            HttpHeaders headers = new HttpHeaders();
            jpa.addAuth(headers);
            restTemplate.postForEntity(jpa.baseUrl() + "/internal/users", new HttpEntity<>(body, headers), Void.class);
        } catch (HttpClientErrorException.Conflict e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Username already taken");
        } catch (HttpClientErrorException.BadRequest e) {
            return ResponseEntity.badRequest().body("Username and password are required");
        } catch (RestClientException e) {
            log.warn("Registration of '{}' failed: user service unavailable: {}", req.getUsername(), e.getMessage());
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body("Service is starting, try again");
        }
        // התחברות אוטומטית אחרי הרשמה מוצלחת
        String token = issueToken(req.getUsername().strip(), req.getPassword());
        log.info("Registered + logged in user '{}'", req.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED).body(token);
    }

    /** מאמת שם משתמש+סיסמה דרך ה-AuthenticationManager ומנפיק JWT. */
    private String issueToken(String username, String password) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(username, password));
        if (authentication.getAuthorities().stream()
                .anyMatch(a -> RemoteUserDetailsService.BLOCKED.equals(a.getAuthority()))) {
            throw new DisabledException("Account blocked");
        }
        String role = authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .filter("ROLE_ADMIN"::equals)
                .findFirst()
                .orElse("ROLE_USER");
        return jwtUtil.generateToken(username, role);
    }
}
