package com.yr.recipemanager.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/** דירוג של משתמש בודד למתכון בודד (1–5). ייחודי לכל (recipe, user). */
@Entity
@Table(name = "ratings", uniqueConstraints = @UniqueConstraint(columnNames = {"recipe_id", "username"}))
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Rating {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "recipe_id", nullable = false)
    private Long recipeId;

    @Column(nullable = false)
    private String username;

    @Column(nullable = false)
    private int stars;
}
