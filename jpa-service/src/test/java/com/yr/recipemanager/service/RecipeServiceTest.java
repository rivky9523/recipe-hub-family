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

    @Test
    void createRecipe_setsOwnerAndClearsId() {
        Recipe input = new Recipe();
        input.setId(999L); // צריך להתאפס כדי שלא יידרס מתכון קיים
        input.setTitle("New");
        when(recipeRepository.save(any(Recipe.class))).thenAnswer(i -> i.getArgument(0));

        Recipe saved = recipeService.createRecipe(input, "alice");

        assertThat(saved.getOwner()).isEqualTo("alice");
        assertThat(saved.getId()).isNull();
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

        Recipe update = new Recipe();
        update.setTitle("Updated");
        Recipe result = recipeService.updateRecipe(1L, update, "ROLE_USER", "alice");

        assertThat(result.getTitle()).isEqualTo("Updated");
    }

    @Test
    void updateRecipe_byOtherUser_throwsForbidden() {
        when(recipeRepository.findById(1L)).thenReturn(Optional.of(recipeOwnedBy("alice")));

        Recipe update = new Recipe();
        update.setTitle("Hacked");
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
