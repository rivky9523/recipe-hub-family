package org.example.securityproject.controller;

import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** ניהול משתמשים (ADMIN בלבד — נבדק ב-jpa-service), מועבר פנימה כמו בקשות המתכונים. */
@RestController
@RequestMapping("/api/users")
public class UserGatewayController {

    private final RecipeGatewayController gateway;

    public UserGatewayController(RecipeGatewayController gateway) {
        this.gateway = gateway;
    }

    @GetMapping
    public ResponseEntity<byte[]> list(Authentication auth) {
        return gateway.forward(HttpMethod.GET, "/api/users", null, auth);
    }

    @PutMapping("/{id}/block")
    public ResponseEntity<byte[]> block(@PathVariable Long id, Authentication auth) {
        return gateway.forward(HttpMethod.PUT, "/api/users/" + id + "/block", null, auth);
    }

    @PutMapping("/{id}/unblock")
    public ResponseEntity<byte[]> unblock(@PathVariable Long id, Authentication auth) {
        return gateway.forward(HttpMethod.PUT, "/api/users/" + id + "/unblock", null, auth);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<byte[]> delete(@PathVariable Long id, Authentication auth) {
        return gateway.forward(HttpMethod.DELETE, "/api/users/" + id, null, auth);
    }
}
