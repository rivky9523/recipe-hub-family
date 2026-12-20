package com.yr.recipemanager.repository;

import com.yr.recipemanager.entity.UserEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;

public interface UserRepository extends JpaRepository<UserEntity, Long> {
    Optional<UserEntity> findByUsername(String username);

    /** כשמתכון נמחק — מורידים אותו מהמועדפים של כולם. */
    @Modifying
    @Query(value = "DELETE FROM user_favorites WHERE recipe_id = ?1", nativeQuery = true)
    void removeFavoriteFromAll(Long recipeId);
}
