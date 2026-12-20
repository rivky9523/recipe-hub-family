package com.yr.recipemanager.repository;

import com.yr.recipemanager.entity.Rating;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface RatingRepository extends JpaRepository<Rating, Long> {

    List<Rating> findByRecipeIdIn(Collection<Long> recipeIds);

    Optional<Rating> findByRecipeIdAndUsername(Long recipeId, String username);

    void deleteByRecipeId(Long recipeId);

    void deleteByUsername(String username);
}
