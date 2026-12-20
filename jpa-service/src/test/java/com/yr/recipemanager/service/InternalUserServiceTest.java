package com.yr.recipemanager.service;

import com.yr.recipemanager.dto.UserAuthDto;
import com.yr.recipemanager.entity.UserEntity;
import com.yr.recipemanager.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class InternalUserServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private InternalUserService internalUserService;

    @Test
    void getAuthDetails_whenMissing_throws404() {
        when(userRepository.findByUsername("ghost")).thenReturn(Optional.empty());
        assertThatThrownBy(() -> internalUserService.getAuthDetails("ghost"))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("404");
    }

    @Test
    void getAuthDetails_returnsHashedPasswordAndRoles() {
        UserEntity user = new UserEntity();
        user.setUsername("alice");
        user.setPassword("$2a$hash");
        user.setRoles(List.of("ROLE_USER"));
        when(userRepository.findByUsername("alice")).thenReturn(Optional.of(user));

        UserAuthDto dto = internalUserService.getAuthDetails("alice");

        assertThat(dto.getUsername()).isEqualTo("alice");
        assertThat(dto.getPassword()).isEqualTo("$2a$hash");
        assertThat(dto.getRoles()).containsExactly("ROLE_USER");
    }

    @Test
    void register_newUser_hashesPasswordAndSaves() {
        when(userRepository.findByUsername("bob")).thenReturn(Optional.empty());
        when(passwordEncoder.encode("pw")).thenReturn("ENCODED");

        internalUserService.register("bob", "pw", null);

        verify(userRepository).save(any(UserEntity.class));
    }

    @Test
    void register_duplicateUsername_throws409() {
        when(userRepository.findByUsername("alice")).thenReturn(Optional.of(new UserEntity()));
        assertThatThrownBy(() -> internalUserService.register("alice", "pw", null))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("409");
        verify(userRepository, never()).save(any());
    }

    @Test
    void register_blankInput_throws400() {
        assertThatThrownBy(() -> internalUserService.register("", "pw", null))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("400");
    }

    @Test
    void register_stripsSpacesAroundUsername() {
        when(userRepository.findByUsername("bob")).thenReturn(Optional.empty());
        internalUserService.register(" bob ", "pw", null);
        verify(userRepository).save(org.mockito.ArgumentMatchers.argThat(u -> u.getUsername().equals("bob")));
    }

    @Test
    void register_tooLongUsername_throws400() {
        assertThatThrownBy(() -> internalUserService.register("x".repeat(51), "pw", null))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("400");
        verify(userRepository, never()).save(any());
    }
}
