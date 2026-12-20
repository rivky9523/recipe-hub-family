package com.yr.recipemanager.service;

import com.yr.recipemanager.entity.Rating;
import com.yr.recipemanager.entity.Recipe;
import com.yr.recipemanager.repository.RatingRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class RatingService {

    private static final Logger log = LoggerFactory.getLogger(RatingService.class);

    private final RatingRepository ratingRepository;

    public RatingService(RatingRepository ratingRepository) {
        this.ratingRepository = ratingRepository;
    }

    @Transactional
    public void rate(String username, Long recipeId, int stars) {
        if (username == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Missing user identity");
        }
        if (stars < 1 || stars > 5) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Stars must be between 1 and 5");
        }
        Rating rating = ratingRepository.findByRecipeIdAndUsername(recipeId, username)
                .orElseGet(() -> {
                    Rating r = new Rating();
                    r.setRecipeId(recipeId);
                    r.setUsername(username);
                    return r;
                });
        rating.setStars(stars);
        ratingRepository.save(rating);
        log.info("User '{}' rated recipe {} with {} stars", username, recipeId, stars);
    }

    /** כשמוחקים מתכון — מוחקים גם את הדירוגים שלו. */
    @Transactional
    public void deleteForRecipe(Long recipeId) {
        ratingRepository.deleteByRecipeId(recipeId);
    }

    /** ממלא לכל מתכון את הממוצע, מספר הדירוגים, והדירוג של המשתמש הנוכחי. */
    public void applyRatings(List<Recipe> recipes, String username) {
        if (recipes.isEmpty()) {
            return;
        }
        List<Long> ids = recipes.stream().map(Recipe::getId).toList();
        Map<Long, List<Rating>> byRecipe = ratingRepository.findByRecipeIdIn(ids).stream()
                .collect(Collectors.groupingBy(Rating::getRecipeId));

        for (Recipe recipe : recipes) {
            List<Rating> ratings = byRecipe.getOrDefault(recipe.getId(), List.of());
            recipe.setRatingCount(ratings.size());
            recipe.setAverageRating(ratings.isEmpty() ? 0.0
                    : Math.round(ratings.stream().mapToInt(Rating::getStars).average().orElse(0) * 10.0) / 10.0);
            recipe.setMyRating(ratings.stream()
                    .filter(r -> r.getUsername().equals(username))
                    .map(Rating::getStars)
                    .findFirst()
                    .orElse(0));
        }
    }
}
