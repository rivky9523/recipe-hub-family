package com.yr.recipemanager.controller;

import com.yr.recipemanager.dto.UserSummary;
import com.yr.recipemanager.service.UserAdminService;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** ניהול משתמשים למנהל. ההרשאה (ADMIN בלבד) נבדקת ב-UserAdminService. */
@RestController
@RequestMapping("/api/users")
public class UserAdminController {

    private final UserAdminService service;

    public UserAdminController(UserAdminService service) {
        this.service = service;
    }

    @GetMapping
    public List<UserSummary> list(@RequestHeader(value = "X-User-Role", required = false) String role) {
        return service.listUsers(role);
    }

    @PutMapping("/{id}/block")
    public String block(@PathVariable Long id,
                        @RequestHeader(value = "X-User-Role", required = false) String role,
                        @RequestHeader(value = "X-User-Name", required = false) String username) {
        service.setBlocked(id, true, role, username);
        return "User " + id + " blocked.";
    }

    @PutMapping("/{id}/unblock")
    public String unblock(@PathVariable Long id,
                          @RequestHeader(value = "X-User-Role", required = false) String role,
                          @RequestHeader(value = "X-User-Name", required = false) String username) {
        service.setBlocked(id, false, role, username);
        return "User " + id + " unblocked.";
    }

    @DeleteMapping("/{id}")
    public String delete(@PathVariable Long id,
                         @RequestHeader(value = "X-User-Role", required = false) String role,
                         @RequestHeader(value = "X-User-Name", required = false) String username) {
        service.deleteUser(id, role, username);
        return "User " + id + " deleted.";
    }
}
