package com.yr.recipemanager.service;

import com.yr.recipemanager.entity.UserEntity;
import com.yr.recipemanager.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class FavoriteServiceTest {

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private FavoriteService favoriteService;

    @Test
    void getFavoriteIds_nullUser_returnsEmpty() {
        assertThat(favoriteService.getFavoriteIds(null)).isEmpty();
    }

    @Test
    void addFavorite_addsIdAndSaves() {
        UserEntity user = new UserEntity();
        user.setUsername("alice");
        when(userRepository.findByUsername("alice")).thenReturn(Optional.of(user));

        favoriteService.addFavorite("alice", 7L);

        assertThat(user.getFavorites()).contains(7L);
        verify(userRepository).save(user);
    }

    @Test
    void addFavorite_nullUser_throws401() {
        assertThatThrownBy(() -> favoriteService.addFavorite(null, 1L))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("401");
        verify(userRepository, org.mockito.Mockito.never()).save(any());
    }
}
