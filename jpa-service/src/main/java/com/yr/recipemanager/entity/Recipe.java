package com.yr.recipemanager.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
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

    public static final String STATUS_PENDING = "PENDING";
    public static final String STATUS_APPROVED = "APPROVED";
    public static final String STATUS_REJECTED = "REJECTED";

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

    // גרסת התמונה שהועלתה (RecipeImage). null = אין תמונה מועלית (משתמשים ב-imageUrl אם יש).
    // נקבע רק בשרת, בזמן העלאה/מחיקה של תמונה.
    private Long imageVersion;

    // של מי המתכון (מקור המתכון, למשל "סבתא רחל") — שונה ממי שהעלה אותו לאתר
    @Size(max = 100, message = "Source must be at most 100 characters")
    private String source;

    // סטטוס פרסום: PENDING (ממתין לאישור), APPROVED (מפורסם לכולם), REJECTED (נדחה).
    // נקבע רק בשרת — הלקוח לא יכול לשנות אותו. null (מתכונים ישנים) = מאושר.
    @Column(length = 20)
    private String status;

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

    @JsonIgnore
    public boolean isApproved() {
        return status == null || STATUS_APPROVED.equals(status);
    }
}
