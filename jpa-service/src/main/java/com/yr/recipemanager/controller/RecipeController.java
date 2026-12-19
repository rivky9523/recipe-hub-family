package com.yr.recipemanager.controller;

import com.yr.recipemanager.dto.RatingRequest;
import com.yr.recipemanager.entity.Recipe;
import com.yr.recipemanager.service.FavoriteService;
import com.yr.recipemanager.service.RatingService;
import com.yr.recipemanager.service.RecipeService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Set;

/**
 * זהות המשתמש מגיעה בכותרות X-User-Name / X-User-Role שה-security-service (ה-gateway)
 * מזריק אחרי אימות ה-JWT. ה-jpa-service סומך עליהן כי הוא נגיש רק ברשת הפנימית.
 */
@RestController
@RequestMapping("/api/recipes")
public class RecipeController {

    private final RecipeService recipeService;
    private final FavoriteService favoriteService;
    private final RatingService ratingService;

    public RecipeController(RecipeService recipeService,
                            FavoriteService favoriteService,
                            RatingService ratingService) {
        this.recipeService = recipeService;
        this.favoriteService = favoriteService;
        this.ratingService = ratingService;
    }

    @GetMapping
    public List<Recipe> getAll(
            @RequestHeader(value = "X-User-Role", required = false) String role,
            @RequestHeader(value = "X-User-Name", required = false) String username) {
        List<Recipe> recipes = recipeService.getRecipesFor(role, username);
        Set<Long> favIds = favoriteService.getFavoriteIds(username);
        recipes.forEach(r -> r.setFavorite(favIds.contains(r.getId())));
        ratingService.applyRatings(recipes, username);
        return recipes;
    }

    @GetMapping("/{id}")
    public Recipe getById(
            @PathVariable Long id,
            @RequestHeader(value = "X-User-Role", required = false) String role,
            @RequestHeader(value = "X-User-Name", required = false) String username) {
        return recipeService.getVisibleRecipe(id, role, username);
    }

    @PostMapping
    public Recipe create(
            @Valid @RequestBody Recipe recipe,
            @RequestHeader(value = "X-User-Role", required = false) String role,
            @RequestHeader(value = "X-User-Name", required = false) String username) {
        return recipeService.createRecipe(recipe, role, username);
    }

    // אישור / דחייה של מתכון — ADMIN בלבד
    @PutMapping("/{id}/approve")
    public Recipe approve(
            @PathVariable Long id,
            @RequestHeader(value = "X-User-Role", required = false) String role,
            @RequestHeader(value = "X-User-Name", required = false) String username) {
        return recipeService.setStatus(id, Recipe.STATUS_APPROVED, role, username);
    }

    @PutMapping("/{id}/reject")
    public Recipe reject(
            @PathVariable Long id,
            @RequestHeader(value = "X-User-Role", required = false) String role,
            @RequestHeader(value = "X-User-Name", required = false) String username) {
        return recipeService.setStatus(id, Recipe.STATUS_REJECTED, role, username);
    }

    @PutMapping("/{id}")
    public Recipe update(
            @PathVariable Long id,
            @Valid @RequestBody Recipe recipe,
            @RequestHeader(value = "X-User-Role", required = false) String role,
            @RequestHeader(value = "X-User-Name", required = false) String username) {
        return recipeService.updateRecipe(id, recipe, role, username);
    }

    @DeleteMapping("/{id}")
    public String delete(
            @PathVariable Long id,
            @RequestHeader(value = "X-User-Role", required = false) String role,
            @RequestHeader(value = "X-User-Name", required = false) String username) {
        recipeService.deleteRecipe(id, role, username);
        return "Recipe " + id + " deleted.";
    }

    @PostMapping("/{id}/favorite")
    public String addFavorite(
            @PathVariable Long id,
            @RequestHeader(value = "X-User-Name", required = false) String username) {
        favoriteService.addFavorite(username, id);
        return "Recipe " + id + " favorited.";
    }

    @DeleteMapping("/{id}/favorite")
    public String removeFavorite(
            @PathVariable Long id,
            @RequestHeader(value = "X-User-Name", required = false) String username) {
        favoriteService.removeFavorite(username, id);
        return "Recipe " + id + " un-favorited.";
    }

    @PostMapping("/{id}/rating")
    public String rate(
            @PathVariable Long id,
            @Valid @RequestBody RatingRequest request,
            @RequestHeader(value = "X-User-Name", required = false) String username) {
        ratingService.rate(username, id, request.getStars());
        return "Recipe " + id + " rated " + request.getStars() + " stars.";
    }
}
