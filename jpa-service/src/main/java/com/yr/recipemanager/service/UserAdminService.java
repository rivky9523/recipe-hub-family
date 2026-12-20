package com.yr.recipemanager.service;

import com.yr.recipemanager.dto.UserSummary;
import com.yr.recipemanager.entity.Comment;
import com.yr.recipemanager.entity.Recipe;
import com.yr.recipemanager.entity.UserEntity;
import com.yr.recipemanager.exception.ForbiddenException;
import com.yr.recipemanager.exception.ResourceNotFoundException;
import com.yr.recipemanager.repository.CommentRepository;
import com.yr.recipemanager.repository.RatingRepository;
import com.yr.recipemanager.repository.RecipeRepository;
import com.yr.recipemanager.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.function.Function;
import java.util.stream.Collectors;

/** ניהול משתמשים — ADMIN בלבד: רשימה, חסימה ומחיקה. */
@Service
public class UserAdminService {

    private static final Logger log = LoggerFactory.getLogger(UserAdminService.class);

    private final UserRepository userRepository;
    private final RecipeRepository recipeRepository;
    private final CommentRepository commentRepository;
    private final RatingRepository ratingRepository;
    private final RecipeService recipeService;
    private final RecipeImageService imageService;
    private final CommentService commentService;
    private final RatingService ratingService;
    private final FavoriteService favoriteService;

    public UserAdminService(UserRepository userRepository, RecipeRepository recipeRepository,
                            CommentRepository commentRepository, RatingRepository ratingRepository,
                            RecipeService recipeService, RecipeImageService imageService,
                            CommentService commentService, RatingService ratingService,
                            FavoriteService favoriteService) {
        this.userRepository = userRepository;
        this.recipeRepository = recipeRepository;
        this.commentRepository = commentRepository;
        this.ratingRepository = ratingRepository;
        this.recipeService = recipeService;
        this.imageService = imageService;
        this.commentService = commentService;
        this.ratingService = ratingService;
        this.favoriteService = favoriteService;
    }

    /** כל המשתמשים, החדשים קודם, עם מספר המתכונים והתגובות של כל אחד. */
    public List<UserSummary> listUsers(String role) {
        requireAdmin(role);
        Map<String, Long> recipes = recipeRepository.findAll().stream()
                .map(Recipe::getOwner).filter(Objects::nonNull)
                .collect(Collectors.groupingBy(Function.identity(), Collectors.counting()));
        Map<String, Long> comments = commentRepository.findAll().stream()
                .map(Comment::getUsername)
                .collect(Collectors.groupingBy(Function.identity(), Collectors.counting()));
        return userRepository.findAll().stream()
                .sorted(Comparator.comparing(UserEntity::getId).reversed())
                .map(u -> new UserSummary(u.getId(), u.getUsername(), isAdminUser(u), u.isBlockedUser(),
                        u.getCreatedAt(),
                        recipes.getOrDefault(u.getUsername(), 0L),
                        comments.getOrDefault(u.getUsername(), 0L)))
                .toList();
    }

    @Transactional
    public void setBlocked(Long id, boolean blocked, String role, String actingUser) {
        requireAdmin(role);
        UserEntity user = findTarget(id);
        user.setBlocked(blocked);
        userRepository.save(user);
        log.info("Admin '{}' {} user '{}'", actingUser, blocked ? "blocked" : "unblocked", user.getUsername());
    }

    /**
     * מוחק את החשבון, התגובות והדירוגים שלו, ומתכונים שלו שעוד לא אושרו.
     * מתכונים שכבר פורסמו נשארים באתר ועוברים לבעלות המנהל שמחק.
     */
    @Transactional
    public void deleteUser(Long id, String role, String actingUser) {
        requireAdmin(role);
        UserEntity user = findTarget(id);
        String name = user.getUsername();
        for (Recipe recipe : recipeRepository.findByOwner(name)) {
            if (recipe.isApproved()) {
                recipe.setOwner(actingUser);
                recipeRepository.save(recipe);
            } else {
                imageService.deleteForRecipe(recipe.getId());
                commentService.deleteForRecipe(recipe.getId());
                ratingService.deleteForRecipe(recipe.getId());
                favoriteService.deleteForRecipe(recipe.getId());
                recipeRepository.delete(recipe);
            }
        }
        commentRepository.deleteByUsername(name);
        ratingRepository.deleteByUsername(name);
        userRepository.delete(user);
        log.info("Admin '{}' deleted user '{}'", actingUser, name);
    }

    private UserEntity findTarget(Long id) {
        UserEntity user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        if (isAdminUser(user)) {
            throw new ForbiddenException("An admin cannot be blocked or deleted");
        }
        return user;
    }

    private void requireAdmin(String role) {
        if (!recipeService.isAdmin(role)) {
            throw new ForbiddenException("Only an admin can manage users");
        }
    }

    private static boolean isAdminUser(UserEntity user) {
        return user.getRoles().stream().anyMatch(r -> r.toUpperCase().contains("ADMIN"));
    }
}
