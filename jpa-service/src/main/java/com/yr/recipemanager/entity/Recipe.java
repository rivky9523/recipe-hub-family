package com.yr.recipemanager.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "recipes")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Recipe {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Title is required")
    @Size(max = 150, message = "Title must be at most 150 characters")
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(columnDefinition = "TEXT")
    private String ingredients;

    @Column(columnDefinition = "TEXT")
    private String instructions;

    private String category;

    @PositiveOrZero(message = "Prep time cannot be negative")
    private Integer prepTimeMinutes;

    @Column(columnDefinition = "TEXT")
    private String imageUrl;

    // של מי המתכון (מקור המתכון, למשל "סבתא רחל") — שונה ממי שהעלה אותו לאתר
    @Size(max = 100, message = "Source must be at most 100 characters")
    private String source;

    // שם המשתמש המחובר שיצר את המתכון (מגיע מה-JWT דרך ה-gateway)
    private String owner;

    // לא נשמרים ב-DB: מחושבים per-request לפי המשתמש המבקש
    @Transient
    private boolean favorite;

    @Transient
    private double averageRating;

    @Transient
    private int ratingCount;

    @Transient
    private int myRating;
}
