package com.arvind.portfolio.service;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.arvind.portfolio.dto.ProjectRequest;
import com.arvind.portfolio.entity.Project;
import com.arvind.portfolio.repository.ProjectRepository;

@Service
public class ProjectService {

    private final ProjectRepository projectRepository;

    public ProjectService(ProjectRepository projectRepository) {
        this.projectRepository = projectRepository;
    }

    // Get all projects for admin

    public List<Project> getAllProjects() {
        return projectRepository
                .findAllByOrderByDisplayOrderAscIdDesc();
    }

    // Get visible projects for public portfolio

    public List<Project> getVisibleProjects() {
        return projectRepository
                .findByVisibleTrueOrderByDisplayOrderAscIdDesc();
    }

    // Get featured and visible projects

    public List<Project> getFeaturedProjects() {
        return projectRepository
                .findByFeaturedTrueAndVisibleTrueOrderByDisplayOrderAscIdDesc();
    }

    // Get single project by ID

    public Project getProjectById(Long id) {
        return projectRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Project not found"
                ));
    }

    // Get single visible project for public portfolio

    public Project getVisibleProjectById(Long id) {

        Project project = getProjectById(id);

        if (!project.isVisible()) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Project not found"
            );
        }

        return project;
    }

    // Create new project

    @Transactional
    public Project createProject(ProjectRequest request) {

        Project project = new Project();

        updateProjectFields(project, request);

        return projectRepository.save(project);
    }

    // Update existing project

    @Transactional
    public Project updateProject(
            Long id,
            ProjectRequest request
    ) {

        Project project = getProjectById(id);

        updateProjectFields(project, request);

        return projectRepository.save(project);
    }

    // Delete project

    @Transactional
    public void deleteProject(Long id) {

        Project project = getProjectById(id);

        projectRepository.delete(project);
    }

    // Update project visibility

    @Transactional
    public Project updateVisibility(
            Long id,
            boolean visible
    ) {

        Project project = getProjectById(id);

        project.setVisible(visible);

        return projectRepository.save(project);
    }

    // Update featured status

    @Transactional
    public Project updateFeaturedStatus(
            Long id,
            boolean featured
    ) {

        Project project = getProjectById(id);

        project.setFeatured(featured);

        return projectRepository.save(project);
    }

    // Project statistics for admin dashboard

    @Transactional(readOnly = true)
    public Map<String, Long> getProjectStats() {

        return Map.of(
                "totalProjects",
                projectRepository.count(),

                "visibleProjects",
                projectRepository.countByVisibleTrue(),

                "hiddenProjects",
                projectRepository.countByVisibleFalse(),

                "featuredProjects",
                projectRepository.countByFeaturedTrue()
        );
    }

    // Common method for create and update

    private void updateProjectFields(
            Project project,
            ProjectRequest request
    ) {

        project.setTitle(request.title().trim());

        project.setShortDescription(
                request.shortDescription().trim()
        );

        project.setDescription(
                normalize(request.description())
        );

        project.setTechnologies(
                request.technologies().trim()
        );

        project.setImageUrl(
                normalize(request.imageUrl())
        );

        project.setGithubUrl(
                normalize(request.githubUrl())
        );

        project.setLiveUrl(
                normalize(request.liveUrl())
        );

        project.setCategory(
                normalize(request.category())
        );

        project.setFeatured(request.featured());

        project.setVisible(request.visible());

        project.setDisplayOrder(request.displayOrder());
    }

    // Convert empty optional fields to null

    private String normalize(String value) {

        if (value == null || value.isBlank()) {
            return null;
        }

        return value.trim();
    }
}