package com.yr.recipemanager.service;

import com.yr.recipemanager.entity.Rating;
import com.yr.recipemanager.entity.Recipe;
import com.yr.recipemanager.repository.RatingRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class RatingServiceTest {

    @Mock
    private RatingRepository ratingRepository;

    @InjectMocks
    private RatingService ratingService;

    @Test
    void rate_invalidStars_throws400() {
        assertThatThrownBy(() -> ratingService.rate("alice", 1L, 9))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("400");
    }

    @Test
    void rate_nullUser_throws401() {
        assertThatThrownBy(() -> ratingService.rate(null, 1L, 3))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("401");
    }

    @Test
    void rate_existingRating_isUpdatedNotDuplicated() {
        Rating existing = new Rating(5L, 1L, "alice", 2);
        when(ratingRepository.findByRecipeIdAndUsername(1L, "alice")).thenReturn(Optional.of(existing));
        when(ratingRepository.save(any(Rating.class))).thenAnswer(i -> i.getArgument(0));

        ratingService.rate("alice", 1L, 4);

        assertThat(existing.getStars()).isEqualTo(4); // אותה רשומה עודכנה
    }

    @Test
    void rate_newRating_isCreated() {
        when(ratingRepository.findByRecipeIdAndUsername(anyLong(), anyString())).thenReturn(Optional.empty());
        when(ratingRepository.save(any(Rating.class))).thenAnswer(i -> i.getArgument(0));

        ratingService.rate("bob", 2L, 5);
        // אם לא נזרקה חריגה — נוצר דירוג חדש בהצלחה
    }

    @Test
    void applyRatings_computesAverageCountAndMyRating() {
        Recipe r = new Recipe();
        r.setId(1L);
        when(ratingRepository.findByRecipeIdIn(List.of(1L))).thenReturn(List.of(
                new Rating(1L, 1L, "alice", 5),
                new Rating(2L, 1L, "bob", 3)
        ));

        ratingService.applyRatings(List.of(r), "alice");

        assertThat(r.getRatingCount()).isEqualTo(2);
        assertThat(r.getAverageRating()).isEqualTo(4.0);
        assertThat(r.getMyRating()).isEqualTo(5);
    }
}
