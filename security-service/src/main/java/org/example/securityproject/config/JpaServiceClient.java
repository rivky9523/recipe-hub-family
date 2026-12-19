package org.example.securityproject.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.http.HttpHeaders;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

/**
 * פרטי הגישה ל-jpa-service: הכתובת + המפתח הסודי (X-Internal-Key) שחייב להתלוות לכל בקשה.
 */
@Component
public class JpaServiceClient {

    private static final Logger log = LoggerFactory.getLogger(JpaServiceClient.class);
    public static final String INTERNAL_KEY_HEADER = "X-Internal-Key";

    private final String baseUrl;
    private final String internalKey;

    public JpaServiceClient(@Value("${app.jpa-service.url}") String baseUrl,
                            @Value("${app.internal-key:}") String internalKey) {
        this.baseUrl = baseUrl.replaceAll("/+$", "");
        this.internalKey = internalKey;
    }

    public String baseUrl() {
        return baseUrl;
    }

    /** מוסיף את המפתח הסודי לכותרות (אם הוגדר). */
    public void addAuth(HttpHeaders headers) {
        if (!internalKey.isBlank()) {
            headers.set(INTERNAL_KEY_HEADER, internalKey);
        }
    }

    /**
     * בשירותי ענן חינמיים השירותים "נרדמים". כשה-gateway מתעורר הוא מעיר מיד גם את
     * ה-jpa-service (ברקע), כך ששניהם עולים במקביל ולא אחד אחרי השני.
     */
    @Async
    @EventListener(ApplicationReadyEvent.class)
    public void wakeUpJpaService() {
        try {
            new RestTemplate().getForObject(baseUrl + "/actuator/health", String.class);
            log.info("jpa-service is up");
        } catch (Exception e) {
            log.info("jpa-service wake-up ping failed (it may still be starting): {}", e.getMessage());
        }
    }
}
