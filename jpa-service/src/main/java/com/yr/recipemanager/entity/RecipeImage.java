package com.yr.recipemanager.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * תמונה שהועלתה למתכון (נשמרת במסד הנתונים, בטבלה נפרדת כדי שרשימת המתכונים לא תטען תמונות).
 * מזהה = מזהה המתכון: לכל מתכון תמונה אחת לכל היותר.
 */
@Entity
@Table(name = "recipe_images")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class RecipeImage {

    @Id
    private Long recipeId;

    @Column(nullable = false, length = 50)
    private String contentType;

    @Column(nullable = false, length = 10_000_000)
    private byte[] data;
}
