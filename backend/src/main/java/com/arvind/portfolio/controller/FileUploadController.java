package com.arvind.portfolio.controller;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.arvind.portfolio.service.FileStorageService;

@RestController
@RequestMapping("/api/admin/uploads")
public class FileUploadController {

    private final FileStorageService fileStorageService;

    public FileUploadController(
            FileStorageService fileStorageService
    ) {

        this.fileStorageService = fileStorageService;
    }

    // Upload project screenshot

    @PostMapping(
            value = "/project-image",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<Map<String, Object>> uploadProjectImage(

            @RequestParam("file") MultipartFile file

    ) {

        String imageUrl =
                fileStorageService.storeProjectImage(file);

        Map<String, Object> response = Map.of(

                "success", true,

                "message", "Project screenshot uploaded successfully.",

                "imageUrl", imageUrl

        );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }
}