package com.yr.recipemanager.controller;

import com.yr.recipemanager.dto.UserAuthDto;
import com.yr.recipemanager.service.InternalUserService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * נקודות קצה פנימיות בלבד עבור security-service.
 * אינן חשופות לאינטרנט — ב-docker-compose ה-jpa-service לא מפרסם פורט החוצה.
 */
@RestController
@RequestMapping("/internal/users")
public class InternalUserController {

    private final InternalUserService internalUserService;

    public InternalUserController(InternalUserService internalUserService) {
        this.internalUserService = internalUserService;
    }

    @GetMapping("/{username}")
    public ResponseEntity<UserAuthDto> getUserForAuth(@PathVariable String username) {
        return ResponseEntity.ok(internalUserService.getAuthDetails(username));
    }

    @PostMapping
    public ResponseEntity<Void> register(@RequestBody UserAuthDto dto) {
        internalUserService.register(dto.getUsername(), dto.getPassword(), dto.getRoles());
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }
}
