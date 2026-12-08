package ru.klimovich.notificationservice.conf;

import io.micrometer.observation.ObservationPredicate;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.http.client.observation.ClientRequestObservationContext;
import org.springframework.http.server.observation.ServerRequestObservationContext;

/**
 * Только для профиля observability: не создавать наблюдения-шум (ни трасс, ни метрик для них).
 * <ul>
 *     <li>tasks.scheduled.execution: опрос outbox по @Scheduled каждые 3 с; отправка в Kafka
 *     из публикатора становится корнем собственной трассы;</li>
 *     <li>spring.security.*: служебные span-ы цепочки фильтров Spring Security (4 на каждый запрос);</li>
 *     <li>входящие запросы к /actuator (scrape Prometheus);</li>
 *     <li>исходящие запросы клиента Eureka (/eureka/...: регистрация, heartbeat, загрузка реестра).</li>
 * </ul>
 * Метрики tasks_scheduled_execution_* и spring_security_* при этом тоже не собираются (на дашбордах не используются).
 */
@Configuration
@Profile("observability")
public class ObservabilityNoiseFilter {

    @Bean
    ObservationPredicate skipNoiseObservations() {
        return (name, context) -> {
            if ("tasks.scheduled.execution".equals(name) || name.startsWith("spring.security.")) {
                return false;
            }
            if (context instanceof ServerRequestObservationContext server) {
                return !server.getCarrier().getRequestURI().startsWith("/actuator");
            }
            if (context instanceof ClientRequestObservationContext client && client.getCarrier() != null) {
                return !client.getCarrier().getURI().getPath().startsWith("/eureka/");
            }
            return true;
        };
    }
}
