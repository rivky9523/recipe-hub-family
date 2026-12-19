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

    /** מתכון מאושר — כולם רואים. ממתין/נדחה — רק מי שהעלה אותו וה-ADMIN. */
    private boolean canSee(Recipe recipe, String role, String username) {
        return recipe.isApproved() || isAdmin(role)
                || (recipe.getOwner() != null && recipe.getOwner().equals(username));
    }

    /**
     * כולם רואים את כל המתכונים המאושרים (Recipe Hub משותף) כדי שאפשר יהיה לדרג ולסמן מועדפים.
     * מתכונים שעוד לא אושרו גלויים רק לבעלים ול-ADMIN.
     * עריכה/מחיקה עדיין מוגבלות לבעלים או ל-ADMIN (ראו requireOwnerOrAdmin).
     */
    public List<Recipe> getRecipesFor(String role, String username) {
        List<Recipe> recipes = recipeRepository.findAll().stream()
                .filter(r -> canSee(r, role, username))
                .collect(java.util.stream.Collectors.toList());
        log.info("Returning {} recipes for user '{}' (role {})", recipes.size(), username, role);
        return recipes;
    }

    public Recipe getRecipeById(Long id) {
        return recipeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Recipe not found with id: " + id));
    }

    public Recipe getVisibleRecipe(Long id, String role, String username) {
        Recipe recipe = getRecipeById(id);
        if (!canSee(recipe, role, username)) {
            throw new ResourceNotFoundException("Recipe not found with id: " + id);
        }
        return recipe;
    }

    /** מתכון של משתמש רגיל ממתין לאישור; מתכון של ADMIN מתפרסם מיד. */
    public Recipe createRecipe(Recipe recipe, String role, String owner) {
        recipe.setId(null);
        recipe.setOwner(owner);
        recipe.setImageVersion(null); // נקבע רק בהעלאת תמונה
        recipe.setStatus(isAdmin(role) ? Recipe.STATUS_APPROVED : Recipe.STATUS_PENDING);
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
        markEditedBy(existing, role);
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

    /** אישור / דחייה של מתכון — ADMIN בלבד. */
    public Recipe setStatus(Long id, String status, String role, String username) {
        if (!isAdmin(role)) {
            throw new ForbiddenException("Only an admin can approve or reject recipes");
        }
        Recipe recipe = getRecipeById(id);
        recipe.setStatus(status);
        Recipe saved = recipeRepository.save(recipe);
        log.info("Admin '{}' set recipe id {} to {}", username, id, status);
        return saved;
    }

    /** עריכה של משתמש רגיל (כולל החלפת תמונה) חוזרת לאישור — כדי שאי אפשר יהיה לשנות מתכון מאושר לתוכן אחר. */
    public void markEditedBy(Recipe recipe, String role) {
        if (!isAdmin(role)) {
            recipe.setStatus(Recipe.STATUS_PENDING);
        }
    }

    public void requireCanModify(Recipe recipe, String role, String username) {
        requireOwnerOrAdmin(recipe, role, username);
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
