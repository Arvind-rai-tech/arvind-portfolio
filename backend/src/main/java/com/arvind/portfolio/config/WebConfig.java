package com.arvind.portfolio.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.springframework.web.servlet.resource.PathResourceResolver;

import com.arvind.portfolio.service.FileStorageService;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    private final FileStorageService fileStorageService;

    public WebConfig(
            FileStorageService fileStorageService
    ) {

        this.fileStorageService = fileStorageService;
    }

    @Override
    public void addResourceHandlers(
            ResourceHandlerRegistry registry
    ) {

        String uploadPath = fileStorageService
                .getUploadDirectory()
                .toUri()
                .toString();

        if (!uploadPath.endsWith("/")) {

            uploadPath += "/";
        }

        registry
                .addResourceHandler("/uploads/projects/**")
                .addResourceLocations(uploadPath)
                .setCachePeriod(3600)
                .resourceChain(true)
                .addResolver(new PathResourceResolver());
    }
}