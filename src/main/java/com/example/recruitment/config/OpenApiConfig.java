package com.example.recruitment.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {
    @Bean
    OpenAPI recruitmentOpenApi() {
        return new OpenAPI().info(new Info().title("Recruitment API - Skeleton")
                .version("v1").description("Khung API; nghiep vu va JWT chua trien khai."));
    }
}
