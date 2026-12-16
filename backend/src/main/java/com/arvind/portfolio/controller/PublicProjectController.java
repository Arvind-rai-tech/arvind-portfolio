package com.arvind.portfolio.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.arvind.portfolio.entity.Project;
import com.arvind.portfolio.service.ProjectService;

@RestController
@RequestMapping("/api/projects")
public class PublicProjectController {

    private final ProjectService projectService;

    public PublicProjectController(
            ProjectService projectService
    ) {
        this.projectService = projectService;
    }

    // Get all visible projects

    @GetMapping
    public ResponseEntity<List<Project>> getVisibleProjects() {

        return ResponseEntity.ok(
                projectService.getVisibleProjects()
        );
    }

    // Get featured and visible projects

    @GetMapping("/featured")
    public ResponseEntity<List<Project>> getFeaturedProjects() {

        return ResponseEntity.ok(
                projectService.getFeaturedProjects()
        );
    }

    // Get single visible project

    @GetMapping("/{id}")
    public ResponseEntity<Project> getProjectById(
            @PathVariable Long id
    ) {

        return ResponseEntity.ok(
                projectService.getVisibleProjectById(id)
        );
    }
}