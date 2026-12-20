package org.example.securityproject.service;

import org.example.securityproject.dto.UserAuthDto;
import org.springframework.beans.factory.annotation.Autowired;
import org.example.securityproject.config.JpaServiceClient;
import org.springframework.http.HttpMethod;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;
import java.util.stream.Collectors;

@Service
public class RemoteUserDetailsService implements UserDetailsService {
    public static final String BLOCKED = "BLOCKED";

    private  WebClient webClient;

    // ה-URL נלקח מתוך application.yml (למשל: http://jpa-service:8082)
    public RemoteUserDetailsService(JpaServiceClient jpa) {
        this.webClient = WebClient.builder()
                .baseUrl(jpa.baseUrl())
                .defaultHeaders(jpa::addAuth)
                .build();
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        try {
            // ביצוע קריאת GET פנימית לשירות ה-JPA
            UserAuthDto userDto = webClient.get()
                    .uri("/internal/users/{username}", username)
                    .retrieve()
                    .bodyToMono(UserAuthDto.class)
                    .block(); // הופך את הקריאה לסינכרונית עבור ה-Filter Chain

            if (userDto == null) {
                throw new UsernameNotFoundException("User not found: " + username);
               // return null;
            }

            // המרת התפקידים (Roles) לאובייקטים שספרינג סקיוריטי מבין.
            // משתמש חסום מסומן ב-BLOCKED; AuthController בודק את זה רק אחרי שהסיסמה נכונה,
            // כדי שמי שלא יודע את הסיסמה לא יגלה שהחשבון חסום.
            var authorities = userDto.getRoles().stream()
                    .map(SimpleGrantedAuthority::new)
                    .collect(Collectors.toList());
            if (userDto.isBlocked()) {
                authorities.add(new SimpleGrantedAuthority(BLOCKED));
            }
            return new User(userDto.getUsername(), userDto.getPassword(), authorities);

        } catch (WebClientResponseException.NotFound e) {
            throw new UsernameNotFoundException("User not found in JPA service: " + username);
        } catch (Exception e) {
            throw new RuntimeException("Failed to communicate with JPA service", e);
        }
    }
}


