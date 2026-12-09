package com.medicare.healthcare.auth.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration
    .AuthenticationConfiguration;

import org.springframework.security.config.annotation.method.configuration
    .EnableMethodSecurity;

import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;

import org.springframework.security.crypto.password.PasswordEncoder;

import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import org.springframework.security.config.Customizer;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;

import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableMethodSecurity
public class SecurityConfig {

  private final JwtAuthenticationFilter jwtFilter;

  @Value("${app.cors.allowed-origin}")
  private String allowedOrigin;

  public SecurityConfig(JwtAuthenticationFilter jwtFilter) {
    this.jwtFilter = jwtFilter;
  }

  @Bean
  public SecurityFilterChain securityFilterChain(
      HttpSecurity http
  ) throws Exception {

    http
        .csrf(csrf -> csrf.disable())

        .cors(Customizer.withDefaults())

        .sessionManagement(session ->
                               session.sessionCreationPolicy(
                                   SessionCreationPolicy.STATELESS
                               )
        )

        .authorizeHttpRequests(auth -> auth

            .requestMatchers(
                HttpMethod.POST,
                "/api/v1/auth/register",
                "/api/v1/auth/login"
            ).permitAll()
            .requestMatchers(
                HttpMethod.GET,
                "/api/v1/medicines/low-stock"
            ).hasAnyRole("PHARMACIST", "ADMIN")

            .requestMatchers(
                HttpMethod.GET,
                "/api/v1/medicines"
            ).permitAll()

            .requestMatchers(
                HttpMethod.GET,
                "/api/v1/medicines/*"
            ).permitAll()

            .requestMatchers(
                HttpMethod.POST,
                "/api/v1/medicines"
            ).hasAnyRole("PHARMACIST", "ADMIN")

            .requestMatchers(
                HttpMethod.PUT,
                "/api/v1/medicines/**"
            ).hasAnyRole("PHARMACIST", "ADMIN")

            .requestMatchers(
                HttpMethod.DELETE,
                "/api/v1/medicines/**"
            ).hasAnyRole("PHARMACIST", "ADMIN")
            .requestMatchers(
                HttpMethod.POST,
                "/api/v1/prescriptions"
            ).hasRole("DOCTOR")
            .requestMatchers(
                HttpMethod.GET,
                "/api/v1/pharmacy/prescriptions/**"
            ).hasRole("PHARMACIST")

            .requestMatchers(
                HttpMethod.POST,
                "/api/v1/pharmacy/sales"
            ).hasRole("PHARMACIST")
            .requestMatchers(
                HttpMethod.GET,
                "/api/v1/pharmacy/sales/my"
            ).hasRole("PATIENT")

            .requestMatchers(
                HttpMethod.GET,
                "/api/v1/pharmacy/sales/*"
            ).hasAnyRole("PATIENT", "PHARMACIST", "ADMIN")
            .requestMatchers(
                HttpMethod.GET,
                "/api/v1/pharmacy/sales"
            ).hasAnyRole("PHARMACIST", "ADMIN")

            .requestMatchers(
                HttpMethod.GET,
                "/api/v1/pharmacy/sales/my"
            ).hasRole("PATIENT")

            .requestMatchers(
                HttpMethod.GET,
                "/api/v1/pharmacy/sales/*"
            ).hasAnyRole("PATIENT", "PHARMACIST", "ADMIN")

            .requestMatchers(
                HttpMethod.GET,
                "/api/v1/pharmacy/prescriptions/**"
            ).hasRole("PHARMACIST")

            .requestMatchers(
                HttpMethod.POST,
                "/api/v1/pharmacy/sales"
            ).hasRole("PHARMACIST")
            .requestMatchers(HttpMethod.GET, "/api/v1/lab-tests")
            .permitAll()

            .requestMatchers(
                HttpMethod.POST,
                "/api/v1/lab-tests"
            ).hasRole("ADMIN")

            .requestMatchers(
                HttpMethod.PUT,
                "/api/v1/lab-tests/*"
            ).hasRole("ADMIN")

            .requestMatchers(
                HttpMethod.DELETE,
                "/api/v1/lab-tests/*"
            ).hasRole("ADMIN")
            .requestMatchers(
                HttpMethod.POST,
                "/api/v1/lab-bookings"
            ).hasRole("PATIENT")

            .requestMatchers(
                HttpMethod.GET,
                "/api/v1/lab-bookings/my"
            ).hasRole("PATIENT")
            .anyRequest().authenticated()
        )

        .exceptionHandling(ex -> ex
            .authenticationEntryPoint(
                new HttpStatusEntryPoint(
                    HttpStatus.UNAUTHORIZED
                )
            )
            .accessDeniedHandler((request, response, exception) ->
                                     response.sendError(
                                         HttpStatus.FORBIDDEN.value(),
                                         "Access denied"
                                     )
            )
        )

        .addFilterBefore(
            jwtFilter,
            UsernamePasswordAuthenticationFilter.class
        );

    return http.build();
  }

  @Bean
  public CorsConfigurationSource corsConfigurationSource() {

    CorsConfiguration config = new CorsConfiguration();

    config.setAllowedOrigins(List.of(allowedOrigin));
    config.setAllowedMethods(
        List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
    );
    config.setAllowedHeaders(
        List.of("Authorization", "Content-Type")
    );
    config.setAllowCredentials(true);

    UrlBasedCorsConfigurationSource source =
        new UrlBasedCorsConfigurationSource();

    source.registerCorsConfiguration("/**", config);

    return source;
  }

  @Bean
  public AuthenticationManager authenticationManager(
      AuthenticationConfiguration configuration
  ) throws Exception {
    return configuration.getAuthenticationManager();
  }
}
