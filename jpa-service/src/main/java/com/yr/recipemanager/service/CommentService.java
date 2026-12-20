package com.yr.recipemanager.service;

import com.yr.recipemanager.entity.Comment;
import com.yr.recipemanager.entity.Recipe;
import com.yr.recipemanager.exception.ForbiddenException;
import com.yr.recipemanager.exception.ResourceNotFoundException;
import com.yr.recipemanager.repository.CommentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class CommentService {

    private static final Logger log = LoggerFactory.getLogger(CommentService.class);

    private final CommentRepository commentRepository;
    private final RecipeService recipeService;

    public CommentService(CommentRepository commentRepository, RecipeService recipeService) {
        this.commentRepository = commentRepository;
        this.recipeService = recipeService;
    }

    /**
     * התגובות שהמשתמש רשאי לראות, מהחדשה לישנה: רק על מתכונים שהוא רואה,
     * ותגובות שעוד לא אושרו — רק לכותב התגובה ול-ADMIN.
     */
    public List<Comment> getCommentsFor(String role, String username) {
        Set<Long> visibleRecipes = recipeService.getRecipesFor(role, username).stream()
                .map(Recipe::getId)
                .collect(Collectors.toSet());
        boolean admin = recipeService.isAdmin(role);
        return commentRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(c -> visibleRecipes.contains(c.getRecipeId()))
                .filter(c -> c.isApproved() || admin || c.getUsername().equals(username))
                .toList();
    }

    public Comment addComment(Long recipeId, String text, String role, String username) {
        if (username == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Missing user identity");
        }
        recipeService.getVisibleRecipe(recipeId, role, username); // 404 אם אסור לראות את המתכון
        Comment comment = new Comment(null, recipeId, username, text.strip(),
                recipeService.isAdmin(role), Instant.now());
        Comment saved = commentRepository.save(comment);
        log.info("User '{}' commented on recipe {}", username, recipeId);
        return saved;
    }

    /** אישור תגובה — ADMIN בלבד. דחייה = מחיקה. */
    public Comment approve(Long id, String role) {
        if (!recipeService.isAdmin(role)) {
            throw new ForbiddenException("Only an admin can approve comments");
        }
        Comment comment = find(id);
        comment.setApproved(true);
        return commentRepository.save(comment);
    }

    public void deleteComment(Long id, String role, String username) {
        Comment comment = find(id);
        if (!recipeService.isAdmin(role) && !comment.getUsername().equals(username)) {
            throw new ForbiddenException("You can only delete your own comments");
        }
        commentRepository.delete(comment);
        log.info("User '{}' deleted comment {}", username, id);
    }

    /** כשמוחקים מתכון — מוחקים גם את התגובות שלו. */
    @Transactional
    public void deleteForRecipe(Long recipeId) {
        commentRepository.deleteByRecipeId(recipeId);
    }

    private Comment find(Long id) {
        return commentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Comment not found with id: " + id));
    }
}
