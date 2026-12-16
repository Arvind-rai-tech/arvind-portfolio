package com.arvind.portfolio.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.arvind.portfolio.entity.Project;

@Repository
public interface ProjectRepository
        extends JpaRepository<Project, Long> {

    // Get all projects in display order
    List<Project> findAllByOrderByDisplayOrderAscIdDesc();

    // Get visible projects for public portfolio
    List<Project> findByVisibleTrueOrderByDisplayOrderAscIdDesc();

    // Get visible featured projects
    List<Project> findByFeaturedTrueAndVisibleTrueOrderByDisplayOrderAscIdDesc();

    // Count visible projects
    long countByVisibleTrue();

    // Count hidden projects
    long countByVisibleFalse();

    // Count featured projects
    long countByFeaturedTrue();

}