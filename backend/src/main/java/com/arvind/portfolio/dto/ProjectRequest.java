package com.arvind.portfolio.dto;

import jakarta.validation.constraints.*;

public record ProjectRequest(

    @NotBlank(message = "Project title is required")
    @Size(max = 150, message = "Title cannot exceed 150 characters")
    String title,

    @NotBlank(message = "Short description is required")
    @Size(max = 300, message = "Short description cannot exceed 300 characters")
    String shortDescription,

    @Size(max = 10000, message = "Description cannot exceed 10000 characters")
    String description,

    @NotBlank(message = "Technologies are required")
    @Size(max = 1000, message = "Technologies cannot exceed 1000 characters")
    String technologies,

    @Size(max = 1000)
    String imageUrl,

    @Size(max = 500)
    @Pattern(
        regexp = "^$|^https?://[^\\s]+$",
        message = "GitHub URL must be a valid HTTP or HTTPS URL"
    )
    String githubUrl,

    @Size(max = 500)
    @Pattern(
        regexp = "^$|^https?://[^\\s]+$",
        message = "Live URL must be a valid HTTP or HTTPS URL"
    )
    String liveUrl,

    @Size(max = 100)
    String category,

    @NotNull(message = "Featured status is required")
    Boolean featured,

    @NotNull(message = "Visibility status is required")
    Boolean visible,

    @NotNull(message = "Display order is required")
    @Min(value = 0, message = "Display order cannot be negative")
    Integer displayOrder

) {
}