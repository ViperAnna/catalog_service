package ru.klimovich.config;

import io.micrometer.observation.ObservationPredicate;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.http.client.observation.ClientRequestObservationContext;
import org.springframework.http.server.reactive.observation.ServerRequestObservationContext;

/**
 * Только для профиля observability: не создавать наблюдения-шум (ни трасс, ни метрик для них).
 * <ul>
 *     <li>входящие запросы к /actuator (scrape Prometheus на management-порту);</li>
 *     <li>исходящие запросы клиента Eureka (/eureka/...: регистрация, heartbeat, загрузка реестра).</li>
 * </ul>
 * Проксирование запросов в сервисы (Spring Cloud Gateway) не затрагивается.
 */
@Configuration
@Profile("observability")
public class ObservabilityNoiseFilter {

    @Bean
    ObservationPredicate skipNoiseObservations() {
        return (name, context) -> {
            if (context instanceof ServerRequestObservationContext server) {
                return !server.getCarrier().getPath().value().startsWith("/actuator");
            }
            if (context instanceof ClientRequestObservationContext client && client.getCarrier() != null) {
                return !client.getCarrier().getURI().getPath().startsWith("/eureka/");
            }
            return true;
        };
    }
}
