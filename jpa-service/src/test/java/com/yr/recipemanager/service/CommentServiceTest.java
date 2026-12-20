package com.yr.recipemanager.service;

import com.yr.recipemanager.entity.Comment;
import com.yr.recipemanager.entity.Recipe;
import com.yr.recipemanager.exception.ForbiddenException;
import com.yr.recipemanager.exception.ResourceNotFoundException;
import com.yr.recipemanager.repository.CommentRepository;
import com.yr.recipemanager.repository.RecipeRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CommentServiceTest {

    private static final String USER = "ROLE_USER";
    private static final String ADMIN = "ROLE_ADMIN";

    @Mock
    private CommentRepository commentRepository;
    @Mock
    private RecipeRepository recipeRepository;

    private CommentService service;

    @BeforeEach
    void setUp() {
        service = new CommentService(commentRepository, new RecipeService(recipeRepository));
    }

    private static Recipe recipe(long id, String status, String owner) {
        Recipe r = new Recipe();
        r.setId(id);
        r.setStatus(status);
        r.setOwner(owner);
        return r;
    }

    private static Comment comment(long id, long recipeId, String username, boolean approved) {
        return new Comment(id, recipeId, username, "טעים", approved, Instant.now());
    }

    @Test
    void userComment_waitsForApproval_adminCommentIsPublished() {
        when(recipeRepository.findById(1L)).thenReturn(Optional.of(recipe(1, Recipe.STATUS_APPROVED, "admin")));
        when(commentRepository.save(any(Comment.class))).thenAnswer(i -> i.getArgument(0));

        Comment byUser = service.addComment(1L, "  יצא מעולה  ", USER, "dana");
        assertThat(byUser.isApproved()).isFalse();
        assertThat(byUser.getText()).isEqualTo("יצא מעולה");
        assertThat(service.addComment(1L, "תודה", ADMIN, "admin").isApproved()).isTrue();
    }

    @Test
    void cannotCommentOnHiddenRecipe() {
        when(recipeRepository.findById(2L)).thenReturn(Optional.of(recipe(2, Recipe.STATUS_PENDING, "dana")));

        assertThatThrownBy(() -> service.addComment(2L, "x", USER, "bob"))
                .isInstanceOf(ResourceNotFoundException.class);
        verify(commentRepository, never()).save(any());
    }

    @Test
    void list_hidesPendingCommentsAndCommentsOnHiddenRecipes() {
        when(recipeRepository.findAll()).thenReturn(List.of(
                recipe(1, Recipe.STATUS_APPROVED, "admin"), recipe(2, Recipe.STATUS_PENDING, "dana")));
        when(commentRepository.findAllByOrderByCreatedAtDesc()).thenReturn(List.of(
                comment(10, 1, "dana", true), comment(11, 1, "dana", false), comment(12, 2, "admin", true)));

        assertThat(service.getCommentsFor(USER, "bob")).extracting(Comment::getId).containsExactly(10L);
        assertThat(service.getCommentsFor(USER, "dana")).extracting(Comment::getId).containsExactly(10L, 11L, 12L);
        assertThat(service.getCommentsFor(ADMIN, "admin")).hasSize(3);
    }

    @Test
    void approve_isAdminOnly() {
        assertThatThrownBy(() -> service.approve(11L, USER)).isInstanceOf(ForbiddenException.class);

        when(commentRepository.findById(11L)).thenReturn(Optional.of(comment(11, 1, "dana", false)));
        when(commentRepository.save(any(Comment.class))).thenAnswer(i -> i.getArgument(0));
        assertThat(service.approve(11L, ADMIN).isApproved()).isTrue();
    }

    @Test
    void delete_onlyByAuthorOrAdmin() {
        Comment c = comment(10, 1, "dana", true);
        when(commentRepository.findById(10L)).thenReturn(Optional.of(c));

        assertThatThrownBy(() -> service.deleteComment(10L, USER, "bob")).isInstanceOf(ForbiddenException.class);
        verify(commentRepository, never()).delete(any());
        service.deleteComment(10L, USER, "dana");
        service.deleteComment(10L, ADMIN, "admin");
        verify(commentRepository, times(2)).delete(c);
    }
}
