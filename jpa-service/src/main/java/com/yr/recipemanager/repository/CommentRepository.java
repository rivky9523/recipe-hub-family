package com.yr.recipemanager.repository;

import com.yr.recipemanager.entity.Comment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CommentRepository extends JpaRepository<Comment, Long> {

    List<Comment> findAllByOrderByCreatedAtDesc();

    void deleteByRecipeId(Long recipeId);

    void deleteByUsername(String username);
}
