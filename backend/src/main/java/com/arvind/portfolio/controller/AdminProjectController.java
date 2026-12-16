package com.arvind.portfolio.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.arvind.portfolio.dto.ProjectRequest;
import com.arvind.portfolio.entity.Project;
import com.arvind.portfolio.service.ProjectService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/admin/projects")
public class AdminProjectController {

    private final ProjectService projectService;

    public AdminProjectController(ProjectService projectService) {
        this.projectService = projectService;
    }

    // Get all projects

    @GetMapping
    public ResponseEntity<List<Project>> getAllProjects() {

        return ResponseEntity.ok(
                projectService.getAllProjects()
        );
    }

    // Get project statistics

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Long>> getProjectStats() {

        return ResponseEntity.ok(
                projectService.getProjectStats()
        );
    }

    // Get single project

    @GetMapping("/{id}")
    public ResponseEntity<Project> getProjectById(
            @PathVariable Long id
    ) {

        return ResponseEntity.ok(
                projectService.getProjectById(id)
        );
    }

    // Create new project

    @PostMapping
    public ResponseEntity<Project> createProject(
            @Valid @RequestBody ProjectRequest request
    ) {

        Project project = projectService.createProject(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(project);
    }

    // Update existing project

    @PutMapping("/{id}")
    public ResponseEntity<Project> updateProject(
            @PathVariable Long id,
            @Valid @RequestBody ProjectRequest request
    ) {

        return ResponseEntity.ok(
                projectService.updateProject(id, request)
        );
    }

    // Update project visibility

    @PatchMapping("/{id}/visibility")
    public ResponseEntity<Project> updateVisibility(
            @PathVariable Long id,
            @RequestParam boolean visible
    ) {

        return ResponseEntity.ok(
                projectService.updateVisibility(id, visible)
        );
    }

    // Update featured status

    @PatchMapping("/{id}/featured")
    public ResponseEntity<Project> updateFeaturedStatus(
            @PathVariable Long id,
            @RequestParam boolean featured
    ) {

        return ResponseEntity.ok(
                projectService.updateFeaturedStatus(id, featured)
        );
    }

    // Delete project

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteProject(
            @PathVariable Long id
    ) {

        projectService.deleteProject(id);

        return ResponseEntity.ok(
                Map.of(
                        "success", true,
                        "message", "Project deleted successfully"
                )
        );
    }
}