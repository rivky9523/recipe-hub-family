package com.yr.recipemanager.service;

import com.yr.recipemanager.entity.Recipe;
import com.yr.recipemanager.entity.RecipeImage;
import com.yr.recipemanager.exception.ResourceNotFoundException;
import com.yr.recipemanager.repository.RecipeImageRepository;
import com.yr.recipemanager.repository.RecipeRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Set;

/** העלאה / הצגה / מחיקה של תמונת מתכון. */
@Service
public class RecipeImageService {

    private static final Logger log = LoggerFactory.getLogger(RecipeImageService.class);

    /** האתר מקטין תמונות לפני ההעלאה; זו תקרה ליתר ביטחון. */
    static final int MAX_BYTES = 3 * 1024 * 1024;
    private static final Set<String> ALLOWED_TYPES = Set.of("image/jpeg", "image/png", "image/webp");

    private final RecipeImageRepository imageRepository;
    private final RecipeRepository recipeRepository;
    private final RecipeService recipeService;

    public RecipeImageService(RecipeImageRepository imageRepository,
                              RecipeRepository recipeRepository,
                              RecipeService recipeService) {
        this.imageRepository = imageRepository;
        this.recipeRepository = recipeRepository;
        this.recipeService = recipeService;
    }

    public RecipeImage getImage(Long recipeId) {
        return imageRepository.findById(recipeId)
                .orElseThrow(() -> new ResourceNotFoundException("No image for recipe " + recipeId));
    }

    @Transactional
    public Recipe saveImage(Long recipeId, byte[] data, String contentType, String role, String username) {
        String type = contentType == null ? "" : contentType.split(";")[0].trim().toLowerCase();
        if (!ALLOWED_TYPES.contains(type)) {
            throw new IllegalArgumentException("Only JPEG, PNG or WebP images are allowed");
        }
        if (data == null || data.length == 0 || data.length > MAX_BYTES) {
            throw new IllegalArgumentException("Image must be smaller than 3MB");
        }
        Recipe recipe = recipeService.getRecipeById(recipeId);
        recipeService.requireCanModify(recipe, role, username);

        imageRepository.save(new RecipeImage(recipeId, type, data));
        // גרסה חדשה = כתובת חדשה, כך שהדפדפן לא יציג תמונה ישנה מהזיכרון
        recipe.setImageVersion(System.currentTimeMillis());
        recipeService.markEditedBy(recipe, role);
        log.info("User '{}' uploaded an image ({} bytes) for recipe {}", username, data.length, recipeId);
        return recipeRepository.save(recipe);
    }

    @Transactional
    public Recipe deleteImage(Long recipeId, String role, String username) {
        Recipe recipe = recipeService.getRecipeById(recipeId);
        recipeService.requireCanModify(recipe, role, username);
        imageRepository.deleteById(recipeId);
        recipe.setImageVersion(null);
        log.info("User '{}' removed the image of recipe {}", username, recipeId);
        return recipeRepository.save(recipe);
    }

    /** כשמוחקים מתכון — מוחקים גם את התמונה שלו. */
    @Transactional
    public void deleteForRecipe(Long recipeId) {
        if (imageRepository.existsById(recipeId)) {
            imageRepository.deleteById(recipeId);
        }
    }
}
