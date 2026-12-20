package com.yr.recipemanager.service;

import com.yr.recipemanager.entity.UserEntity;
import com.yr.recipemanager.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.Set;

@Service
public class FavoriteService {

    private static final Logger log = LoggerFactory.getLogger(FavoriteService.class);

    private final UserRepository userRepository;

    public FavoriteService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public Set<Long> getFavoriteIds(String username) {
        if (username == null) {
            return Set.of();
        }
        return userRepository.findByUsername(username)
                .map(UserEntity::getFavorites)
                .orElse(Set.of());
    }

    @Transactional
    public void addFavorite(String username, Long recipeId) {
        UserEntity user = requireUser(username);
        user.getFavorites().add(recipeId);
        userRepository.save(user);
        log.info("User '{}' favorited recipe {}", username, recipeId);
    }

    @Transactional
    public void removeFavorite(String username, Long recipeId) {
        UserEntity user = requireUser(username);
        user.getFavorites().remove(recipeId);
        userRepository.save(user);
        log.info("User '{}' un-favorited recipe {}", username, recipeId);
    }

    /** כשמוחקים מתכון — מורידים אותו מהמועדפים של כולם. */
    @Transactional
    public void deleteForRecipe(Long recipeId) {
        userRepository.removeFavoriteFromAll(recipeId);
    }

    private UserEntity requireUser(String username) {
        if (username == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Missing user identity");
        }
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }
}
