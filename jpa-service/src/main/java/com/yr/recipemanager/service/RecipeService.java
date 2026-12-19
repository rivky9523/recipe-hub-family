package com.yr.recipemanager.service;

import com.yr.recipemanager.entity.Recipe;
import com.yr.recipemanager.exception.ForbiddenException;
import com.yr.recipemanager.exception.ResourceNotFoundException;
import com.yr.recipemanager.repository.RecipeRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class RecipeService {

    private static final Logger log = LoggerFactory.getLogger(RecipeService.class);

    private final RecipeRepository recipeRepository;

    public RecipeService(RecipeRepository recipeRepository) {
        this.recipeRepository = recipeRepository;
    }

    private boolean isAdmin(String role) {
        return role != null && role.toUpperCase().contains("ADMIN");
    }

    /**
     * כולם רואים את כל המתכונים (Recipe Hub משותף) כדי שאפשר יהיה לדרג ולסמן מועדפים.
     * עריכה/מחיקה עדיין מוגבלות לבעלים או ל-ADMIN (ראו requireOwnerOrAdmin).
     */
    public List<Recipe> getRecipesFor(String role, String username) {
        List<Recipe> recipes = recipeRepository.findAll();
        log.info("Returning {} recipes for user '{}' (role {})", recipes.size(), username, role);
        return recipes;
    }

    public Recipe getRecipeById(Long id) {
        return recipeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Recipe not found with id: " + id));
    }

    public Recipe createRecipe(Recipe recipe, String owner) {
        recipe.setId(null);
        recipe.setOwner(owner);
        Recipe saved = recipeRepository.save(recipe);
        log.info("User '{}' created recipe id {}", owner, saved.getId());
        return saved;
    }

    public Recipe updateRecipe(Long id, Recipe updated, String role, String username) {
        Recipe existing = getRecipeById(id);
        requireOwnerOrAdmin(existing, role, username);
        existing.setTitle(updated.getTitle());
        existing.setDescription(updated.getDescription());
        existing.setIngredients(updated.getIngredients());
        existing.setInstructions(updated.getInstructions());
        existing.setCategory(updated.getCategory());
        existing.setPrepTimeMinutes(updated.getPrepTimeMinutes());
        existing.setImageUrl(updated.getImageUrl());
        existing.setSource(updated.getSource());
        Recipe saved = recipeRepository.save(existing);
        log.info("User '{}' updated recipe id {}", username, id);
        return saved;
    }

    public void deleteRecipe(Long id, String role, String username) {
        Recipe existing = getRecipeById(id);
        requireOwnerOrAdmin(existing, role, username);
        recipeRepository.delete(existing);
        log.info("User '{}' deleted recipe id {}", username, id);
    }

    private void requireOwnerOrAdmin(Recipe recipe, String role, String username) {
        if (isAdmin(role)) {
            return;
        }
        if (recipe.getOwner() == null || !recipe.getOwner().equals(username)) {
            log.warn("User '{}' tried to modify recipe id {} owned by '{}'",
                    username, recipe.getId(), recipe.getOwner());
            throw new ForbiddenException("You can only modify your own recipes");
        }
    }
}
