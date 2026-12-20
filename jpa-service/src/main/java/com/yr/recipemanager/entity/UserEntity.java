package com.yr.recipemanager.entity;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String username;

    // הסיסמה נשמרת מוצפנת (BCrypt) בלבד — לעולם לא ב-plaintext
    @Column(nullable = false)
    private String password;

    // לדוגמה: ["ROLE_ADMIN"], ["ROLE_USER"]
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "user_roles", joinColumns = @JoinColumn(name = "user_id"))
    @Column(name = "role")
    private List<String> roles = new ArrayList<>();

    // מזהי המתכונים שהמשתמש סימן כמועדפים
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "user_favorites", joinColumns = @JoinColumn(name = "user_id"))
    @Column(name = "recipe_id")
    private Set<Long> favorites = new HashSet<>();

    // חסום על ידי המנהל: לא יכול להתחבר או לפעול באתר. null (משתמשים ישנים) = לא חסום
    private Boolean blocked;

    // מתי נרשם. null אצל משתמשים שנרשמו לפני שהתאריך נשמר
    @Column(name = "created_at")
    private Instant createdAt;

    public boolean isBlockedUser() {
        return Boolean.TRUE.equals(blocked);
    }
}
