package com.arvind.portfolio.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.arvind.portfolio.entity.Admin;
import com.arvind.portfolio.repository.AdminRepository;

@Component
public class AdminInitializer implements CommandLineRunner {

    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${portfolio.admin.email}")
    private String adminEmail;

    @Value("${portfolio.admin.password:}")
    private String adminPassword;

    public AdminInitializer(
            AdminRepository adminRepository,
            PasswordEncoder passwordEncoder) {

        this.adminRepository = adminRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {

        if (!adminRepository.existsByEmail(adminEmail)) {

            if (adminPassword.length() < 12 ||
                adminPassword.getBytes(
                    java.nio.charset.StandardCharsets.UTF_8
                ).length > 72) {
                throw new IllegalStateException(
                    "Set a valid admin password of at least 12 characters"
                );
            }

            Admin admin = new Admin();

            admin.setName("Arvind Rai");
            admin.setEmail(adminEmail);
            admin.setPassword(
                passwordEncoder.encode(adminPassword)
            );
            admin.setRole("ADMIN");
            admin.setActive(true);

            adminRepository.save(admin);

            System.out.println(
                "Admin account created successfully!"
            );
        }
    }
}