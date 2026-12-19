package com.yr.recipemanager.repository;

import com.yr.recipemanager.entity.RecipeImage;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RecipeImageRepository extends JpaRepository<RecipeImage, Long> {
}
