package org.example.securityproject.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.client.RestTemplate;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

/**
 * שער הכניסה: כל בקשת recipes שעברה אימות JWT מועברת פנימה ל-jpa-service,
 * עם זהות המשתמש בכותרות X-User-Name / X-User-Role. ה-jpa-service אינו חשוף החוצה.
 * הגוף מועבר כ-bytes גולמיים כדי לא לקלקל קידוד UTF-8 (חשוב לטקסט בעברית).
 */
@RestController
@RequestMapping("/api/recipes")
public class RecipeGatewayController {

    // application/json;charset=UTF-8 — כדי שכל לקוח (דפדפן/כלים) יפענח עברית נכון
    private static final MediaType JSON_UTF8 = new MediaType("application", "json", StandardCharsets.UTF_8);

    private final RestTemplate restTemplate = new RestTemplate();
    private final String jpaServiceUrl;

    public RecipeGatewayController(@Value("${app.jpa-service.url}") String jpaServiceUrl) {
        this.jpaServiceUrl = jpaServiceUrl;
    }

    @GetMapping
    public ResponseEntity<byte[]> getAll(Authentication auth) {
        return forward(HttpMethod.GET, "/api/recipes", null, auth);
    }

    @GetMapping("/{id}")
    public ResponseEntity<byte[]> getById(@PathVariable Long id, Authentication auth) {
        return forward(HttpMethod.GET, "/api/recipes/" + id, null, auth);
    }

    @PostMapping
    public ResponseEntity<byte[]> create(@RequestBody(required = false) byte[] body, Authentication auth) {
        return forward(HttpMethod.POST, "/api/recipes", body, auth);
    }

    @PutMapping("/{id}")
    public ResponseEntity<byte[]> update(@PathVariable Long id, @RequestBody(required = false) byte[] body, Authentication auth) {
        return forward(HttpMethod.PUT, "/api/recipes/" + id, body, auth);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<byte[]> delete(@PathVariable Long id, Authentication auth) {
        return forward(HttpMethod.DELETE, "/api/recipes/" + id, null, auth);
    }

    // אישור / דחייה (ההרשאה — ADMIN בלבד — נבדקת ב-jpa-service לפי X-User-Role מה-JWT)
    @PutMapping("/{id}/approve")
    public ResponseEntity<byte[]> approve(@PathVariable Long id, Authentication auth) {
        return forward(HttpMethod.PUT, "/api/recipes/" + id + "/approve", null, auth);
    }

    @PutMapping("/{id}/reject")
    public ResponseEntity<byte[]> reject(@PathVariable Long id, Authentication auth) {
        return forward(HttpMethod.PUT, "/api/recipes/" + id + "/reject", null, auth);
    }

    @PostMapping("/{id}/favorite")
    public ResponseEntity<byte[]> addFavorite(@PathVariable Long id, Authentication auth) {
        return forward(HttpMethod.POST, "/api/recipes/" + id + "/favorite", null, auth);
    }

    @DeleteMapping("/{id}/favorite")
    public ResponseEntity<byte[]> removeFavorite(@PathVariable Long id, Authentication auth) {
        return forward(HttpMethod.DELETE, "/api/recipes/" + id + "/favorite", null, auth);
    }

    @PostMapping("/{id}/rating")
    public ResponseEntity<byte[]> rate(@PathVariable Long id, @RequestBody(required = false) byte[] body, Authentication auth) {
        return forward(HttpMethod.POST, "/api/recipes/" + id + "/rating", body, auth);
    }

    private ResponseEntity<byte[]> forward(HttpMethod method, String path, byte[] body, Authentication auth) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        // HTTP headers לא מעבירים בבטחה תווים שאינם ASCII (כמו עברית),
        // לכן מקודדים את שם המשתמש (ה-jpa-service מפענח בחזרה).
        headers.set("X-User-Name", URLEncoder.encode(auth.getName(), StandardCharsets.UTF_8));
        headers.set("X-User-Role", extractRole(auth));

        HttpEntity<byte[]> entity = new HttpEntity<>(body, headers);
        try {
            ResponseEntity<byte[]> upstream =
                    restTemplate.exchange(jpaServiceUrl + path, method, entity, byte[].class);
            // רק סטטוס + גוף (בלי כותרות hop-by-hop של ה-upstream כמו Transfer-Encoding,
            // אחרת ה-Tomcat שלנו יוסיף עוד אחת ו-nginx ידחה עם 502).
            return ResponseEntity.status(upstream.getStatusCode())
                    .contentType(JSON_UTF8)
                    .body(upstream.getBody());
        } catch (RestClientResponseException e) {
            return ResponseEntity.status(e.getStatusCode())
                    .contentType(JSON_UTF8)
                    .body(e.getResponseBodyAsByteArray());
        }
    }

    private String extractRole(Authentication auth) {
        return auth.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .filter(a -> a.toUpperCase().contains("ADMIN"))
                .findFirst()
                .orElse("ROLE_USER");
    }
}
