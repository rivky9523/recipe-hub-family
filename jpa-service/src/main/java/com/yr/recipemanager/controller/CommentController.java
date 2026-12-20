package com.yr.recipemanager.controller;

import com.yr.recipemanager.dto.CommentRequest;
import com.yr.recipemanager.entity.Comment;
import com.yr.recipemanager.service.CommentService;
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

/** תגובות למתכונים. זהות המשתמש מגיעה מה-gateway, כמו ב-RecipeController. */
@RestController
@RequestMapping("/api/recipes")
public class CommentController {

    private final CommentService commentService;

    public CommentController(CommentService commentService) {
        this.commentService = commentService;
    }

    @GetMapping("/comments")
    public List<Comment> getAll(
            @RequestHeader(value = "X-User-Role", required = false) String role,
            @RequestHeader(value = "X-User-Name", required = false) String username) {
        return commentService.getCommentsFor(role, username);
    }

    @PostMapping("/{id}/comments")
    public Comment add(
            @PathVariable Long id,
            @Valid @RequestBody CommentRequest request,
            @RequestHeader(value = "X-User-Role", required = false) String role,
            @RequestHeader(value = "X-User-Name", required = false) String username) {
        return commentService.addComment(id, request.getText(), role, username);
    }

    @PutMapping("/comments/{commentId}/approve")
    public Comment approve(
            @PathVariable Long commentId,
            @RequestHeader(value = "X-User-Role", required = false) String role) {
        return commentService.approve(commentId, role);
    }

    @DeleteMapping("/comments/{commentId}")
    public String delete(
            @PathVariable Long commentId,
            @RequestHeader(value = "X-User-Role", required = false) String role,
            @RequestHeader(value = "X-User-Name", required = false) String username) {
        commentService.deleteComment(commentId, role, username);
        return "Comment " + commentId + " deleted.";
    }
}
