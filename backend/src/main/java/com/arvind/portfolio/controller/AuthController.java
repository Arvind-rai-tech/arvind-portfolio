package com.arvind.portfolio.controller;

import java.nio.charset.StandardCharsets;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.arvind.portfolio.dto.LoginRequest;
import com.arvind.portfolio.entity.Admin;
import com.arvind.portfolio.repository.AdminRepository;
import com.arvind.portfolio.security.JwtService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthController(
            AdminRepository adminRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {

        this.adminRepository = adminRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @Valid @RequestBody LoginRequest request) {

        Admin admin = adminRepository
                .findByEmail(request.email().trim())
                .orElse(null);

        if (admin == null ||
            !admin.isActive() ||
            !"ADMIN".equals(admin.getRole()) ||
            request.password()
                .getBytes(StandardCharsets.UTF_8).length > 72 ||
            !passwordEncoder.matches(
                request.password(), admin.getPassword())) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of(
                        "success", false,
                        "message", "Invalid email or password"
                    ));
        }

        String token =
                jwtService.generateToken(admin.getEmail());

        return ResponseEntity.ok(Map.of(
            "success", true,
            "message", "Login successful",
            "token", token,
            "name", admin.getName(),
            "email", admin.getEmail(),
            "role", admin.getRole()
        ));
    }
}