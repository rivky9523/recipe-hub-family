package com.yr.recipemanager.dto;

import java.time.Instant;

/** שורה ברשימת המשתמשים של המנהל. createdAt ריק אצל משתמשים שנרשמו לפני שהתאריך נשמר. */
public record UserSummary(Long id, String username, boolean admin, boolean blocked,
                          Instant createdAt, long recipes, long comments) {
}
