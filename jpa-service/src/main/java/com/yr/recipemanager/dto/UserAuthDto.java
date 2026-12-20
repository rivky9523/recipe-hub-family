package com.yr.recipemanager.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * המבנה שעובר על גבי HTTP פנימי אל security-service.
 * חייב להיות זהה ל-UserAuthDto שבצד ה-security.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserAuthDto {
    private String username;
    private String password; // ה-hash המוצפן מה-DB
    private List<String> roles;
    private boolean blocked; // חסום על ידי המנהל — ה-security-service לא ינפיק לו התחברות

    public UserAuthDto(String username, String password, List<String> roles) {
        this(username, password, roles, false);
    }
}
