package com.arvind.portfolio.controller;

import java.security.Principal;
import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @GetMapping("/dashboard")
    public Map<String, Object> dashboard(
            Principal principal) {

        return Map.of(
            "success", true,
            "message", "Welcome to Admin Dashboard",
            "email", principal.getName()
        );
    }
}