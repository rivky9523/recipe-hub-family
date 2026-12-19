package com.yr.recipemanager.service;

import com.yr.recipemanager.entity.Recipe;
import com.yr.recipemanager.exception.ForbiddenException;
import com.yr.recipemanager.repository.RecipeImageRepository;
import com.yr.recipemanager.repository.RecipeRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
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
class RecipeImageServiceTest {

    @Mock private RecipeImageRepository imageRepository;
    @Mock private RecipeRepository recipeRepository;
    private RecipeImageService service;

    private final byte[] jpeg = {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, 1, 2, 3};

    @BeforeEach
    void setUp() {
        service = new RecipeImageService(imageRepository, recipeRepository, new RecipeService(recipeRepository));
    }

    private Recipe approvedRecipeOf(String owner) {
        Recipe r = new Recipe();
        r.setId(1L);
        r.setTitle("Cake");
        r.setOwner(owner);
        r.setStatus(Recipe.STATUS_APPROVED);
        return r;
    }

    @Test
    void ownerUpload_savesImage_setsVersion_andSendsBackForApproval() {
        when(recipeRepository.findById(1L)).thenReturn(Optional.of(approvedRecipeOf("alice")));
        when(recipeRepository.save(any(Recipe.class))).thenAnswer(i -> i.getArgument(0));

        Recipe saved = service.saveImage(1L, jpeg, "image/jpeg", "ROLE_USER", "alice");

        verify(imageRepository).save(any());
        assertThat(saved.getImageVersion()).isNotNull();
        assertThat(saved.getStatus()).isEqualTo(Recipe.STATUS_PENDING);
    }

    @Test
    void adminUpload_keepsRecipePublished() {
        when(recipeRepository.findById(1L)).thenReturn(Optional.of(approvedRecipeOf("alice")));
        when(recipeRepository.save(any(Recipe.class))).thenAnswer(i -> i.getArgument(0));
        assertThat(service.saveImage(1L, jpeg, "image/jpeg", "ROLE_ADMIN", "admin").getStatus())
                .isEqualTo(Recipe.STATUS_APPROVED);
    }

    @Test
    void otherUserUpload_isForbidden() {
        when(recipeRepository.findById(1L)).thenReturn(Optional.of(approvedRecipeOf("alice")));
        assertThatThrownBy(() -> service.saveImage(1L, jpeg, "image/jpeg", "ROLE_USER", "bob"))
                .isInstanceOf(ForbiddenException.class);
        verify(imageRepository, never()).save(any());
    }

    @Test
    void nonImageUpload_isRejected() {
        assertThatThrownBy(() -> service.saveImage(1L, jpeg, "application/pdf", "ROLE_ADMIN", "admin"))
                .isInstanceOf(IllegalArgumentException.class);
    }
}
