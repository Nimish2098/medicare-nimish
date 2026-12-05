package com.medicare.healthcare.common.config;


import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.bootstrap-admin")
public record BootStrapAdminProperties(
    String email,
    String password
) {}