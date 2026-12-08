package ru.seller_service.config;

import io.grpc.ManagedChannel;
import io.grpc.ManagedChannelBuilder;
import io.micrometer.core.instrument.binder.grpc.ObservationGrpcClientInterceptor;
import io.micrometer.observation.ObservationRegistry;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import ru.klimovich.grpc.user.UserServiceGrpc;

@Configuration
public class GrpcClientConfig {

    @Bean
    public ManagedChannel managedChannel(ObservationRegistry observationRegistry) {
        return ManagedChannelBuilder
                .forAddress("user-service", 9090)
                .usePlaintext()
                // канал создается вручную, поэтому interceptor net.devh не применяется: трассировка (traceparent в metadata) и метрики gRPC-клиента
                .intercept(new ObservationGrpcClientInterceptor(observationRegistry))
                .build();
    }

    @Bean
    UserServiceGrpc.UserServiceBlockingStub userStub(
            ManagedChannel channel
    ) {

        return UserServiceGrpc.newBlockingStub(channel);

    }
}
