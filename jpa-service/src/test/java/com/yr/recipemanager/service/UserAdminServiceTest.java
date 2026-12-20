package com.yr.recipemanager.service;

import com.yr.recipemanager.entity.Recipe;
import com.yr.recipemanager.entity.UserEntity;
import com.yr.recipemanager.exception.ForbiddenException;
import com.yr.recipemanager.repository.CommentRepository;
import com.yr.recipemanager.repository.RatingRepository;
import com.yr.recipemanager.repository.RecipeRepository;
import com.yr.recipemanager.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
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
class UserAdminServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private RecipeRepository recipeRepository;
    @Mock private CommentRepository commentRepository;
    @Mock private RatingRepository ratingRepository;
    @Mock private RecipeImageService imageService;
    @Mock private CommentService commentService;
    @Mock private RatingService ratingService;
    @Mock private FavoriteService favoriteService;

    private UserAdminService service;

    @BeforeEach
    void setUp() {
        service = new UserAdminService(userRepository, recipeRepository, commentRepository, ratingRepository,
                new RecipeService(recipeRepository), imageService, commentService, ratingService, favoriteService);
    }

    private static UserEntity user(long id, String name, String role) {
        UserEntity u = new UserEntity();
        u.setId(id);
        u.setUsername(name);
        u.setRoles(List.of(role));
        return u;
    }

    private static Recipe recipe(long id, String owner, String status) {
        Recipe r = new Recipe();
        r.setId(id);
        r.setOwner(owner);
        r.setStatus(status);
        return r;
    }

    @Test
    void regularUserCannotListUsers() {
        assertThatThrownBy(() -> service.listUsers("ROLE_USER")).isInstanceOf(ForbiddenException.class);
    }

    @Test
    void adminCannotBeBlocked() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(user(1, "admin", "ROLE_ADMIN")));
        assertThatThrownBy(() -> service.setBlocked(1L, true, "ROLE_ADMIN", "admin"))
                .isInstanceOf(ForbiddenException.class);
        verify(userRepository, never()).save(any());
    }

    @Test
    void blockMarksUserBlocked() {
        UserEntity bob = user(2, "bob", "ROLE_USER");
        when(userRepository.findById(2L)).thenReturn(Optional.of(bob));
        service.setBlocked(2L, true, "ROLE_ADMIN", "admin");
        assertThat(bob.isBlockedUser()).isTrue();
        verify(userRepository).save(bob);
    }

    @Test
    void deleteKeepsPublishedRecipesForAdminAndRemovesTheRest() {
        UserEntity bob = user(2, "bob", "ROLE_USER");
        Recipe published = recipe(10, "bob", Recipe.STATUS_APPROVED);
        Recipe pending = recipe(11, "bob", Recipe.STATUS_PENDING);
        when(userRepository.findById(2L)).thenReturn(Optional.of(bob));
        when(recipeRepository.findByOwner("bob")).thenReturn(List.of(published, pending));

        service.deleteUser(2L, "ROLE_ADMIN", "admin");

        assertThat(published.getOwner()).isEqualTo("admin");
        verify(recipeRepository).save(published);
        verify(recipeRepository).delete(pending);
        verify(recipeRepository, never()).delete(published);
        verify(commentRepository).deleteByUsername("bob");
        verify(ratingRepository).deleteByUsername("bob");
        verify(userRepository).delete(bob);
    }
}
