package com.yr.recipemanager.service;

import com.yr.recipemanager.entity.Recipe;
import com.yr.recipemanager.exception.ForbiddenException;
import com.yr.recipemanager.exception.ResourceNotFoundException;
import com.yr.recipemanager.repository.RecipeRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class RecipeServiceTest {

    @Mock
    private RecipeRepository recipeRepository;

    @InjectMocks
    private RecipeService recipeService;

    private Recipe recipeOwnedBy(String owner) {
        Recipe r = new Recipe();
        r.setId(1L);
        r.setTitle("Test");
        r.setOwner(owner);
        return r;
    }

    /** מתכון תקין (עם מצרכים ואופן הכנה) — עובר את בדיקת התוכן. */
    private Recipe validRecipe(String title) {
        Recipe r = new Recipe();
        r.setTitle(title);
        r.setIngredients("Flour, eggs, sugar");
        r.setInstructions("Mix everything and bake for 30 minutes.");
        return r;
    }

    @Test
    void createRecipe_setsOwnerAndClearsId() {
        Recipe input = validRecipe("New");
        input.setId(999L); // צריך להתאפס כדי שלא יידרס מתכון קיים
        input.setStatus(Recipe.STATUS_APPROVED); // הלקוח לא יכול לאשר את עצמו
        when(recipeRepository.save(any(Recipe.class))).thenAnswer(i -> i.getArgument(0));

        Recipe saved = recipeService.createRecipe(input, "ROLE_USER", "alice");

        assertThat(saved.getOwner()).isEqualTo("alice");
        assertThat(saved.getId()).isNull();
        assertThat(saved.getStatus()).isEqualTo(Recipe.STATUS_PENDING);
    }

    @Test
    void createRecipe_byAdmin_isPublishedImmediately() {
        when(recipeRepository.save(any(Recipe.class))).thenAnswer(i -> i.getArgument(0));
        Recipe saved = recipeService.createRecipe(validRecipe("New"), "ROLE_ADMIN", "admin");
        assertThat(saved.getStatus()).isEqualTo(Recipe.STATUS_APPROVED);
    }

    @Test
    void createRecipe_withoutIngredientsOrInstructions_isRejected() {
        Recipe junk = new Recipe();
        junk.setTitle("Hello");
        assertThatThrownBy(() -> recipeService.createRecipe(junk, "ROLE_USER", "alice"))
                .isInstanceOf(IllegalArgumentException.class);
        verify(recipeRepository, never()).save(any());
    }

    @Test
    void createRecipe_withLink_isRejected() {
        Recipe spam = validRecipe("Great deal");
        spam.setInstructions("Visit www.example.com for the best prices!");
        assertThatThrownBy(() -> recipeService.createRecipe(spam, "ROLE_USER", "alice"))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void getRecipesFor_hidesOthersPendingRecipes() {
        Recipe approved = recipeOwnedBy("alice");
        approved.setStatus(Recipe.STATUS_APPROVED);
        Recipe legacy = recipeOwnedBy("alice"); // status null = מתכון ישן, נחשב מאושר
        Recipe alicePending = recipeOwnedBy("alice");
        alicePending.setStatus(Recipe.STATUS_PENDING);
        when(recipeRepository.findAll()).thenReturn(List.of(approved, legacy, alicePending));

        assertThat(recipeService.getRecipesFor("ROLE_USER", "bob")).containsExactly(approved, legacy);
        assertThat(recipeService.getRecipesFor("ROLE_USER", "alice")).hasSize(3);
        assertThat(recipeService.getRecipesFor("ROLE_ADMIN", "admin")).hasSize(3);
    }

    @Test
    void setStatus_byNonAdmin_throwsForbidden() {
        assertThatThrownBy(() -> recipeService.setStatus(1L, Recipe.STATUS_APPROVED, "ROLE_USER", "alice"))
                .isInstanceOf(ForbiddenException.class);
        verify(recipeRepository, never()).save(any());
    }

    @Test
    void getRecipeById_whenMissing_throwsNotFound() {
        when(recipeRepository.findById(42L)).thenReturn(Optional.empty());
        assertThatThrownBy(() -> recipeService.getRecipeById(42L))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void updateRecipe_byOwner_succeeds() {
        when(recipeRepository.findById(1L)).thenReturn(Optional.of(recipeOwnedBy("alice")));
        when(recipeRepository.save(any(Recipe.class))).thenAnswer(i -> i.getArgument(0));

        Recipe update = validRecipe("Updated");
        Recipe result = recipeService.updateRecipe(1L, update, "ROLE_USER", "alice");

        assertThat(result.getTitle()).isEqualTo("Updated");
        // עריכה של משתמש רגיל חוזרת לאישור
        assertThat(result.getStatus()).isEqualTo(Recipe.STATUS_PENDING);
    }

    @Test
    void updateRecipe_byOtherUser_throwsForbidden() {
        when(recipeRepository.findById(1L)).thenReturn(Optional.of(recipeOwnedBy("alice")));

        Recipe update = validRecipe("Hacked");
        assertThatThrownBy(() -> recipeService.updateRecipe(1L, update, "ROLE_USER", "bob"))
                .isInstanceOf(ForbiddenException.class);
        verify(recipeRepository, never()).save(any());
    }

    @Test
    void deleteRecipe_byAdmin_succeedsEvenIfNotOwner() {
        when(recipeRepository.findById(1L)).thenReturn(Optional.of(recipeOwnedBy("alice")));
        recipeService.deleteRecipe(1L, "ROLE_ADMIN", "admin");
        verify(recipeRepository).delete(any(Recipe.class));
    }
}
