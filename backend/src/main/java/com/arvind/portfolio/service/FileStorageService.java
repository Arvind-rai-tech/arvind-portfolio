package com.arvind.portfolio.service;

import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardOpenOption;
import java.util.Iterator;
import java.util.Locale;
import java.util.UUID;

import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.stream.ImageInputStream;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import jakarta.annotation.PostConstruct;

@Service
public class FileStorageService {

    private final Path uploadDirectory;

    private final long maxFileSize;

    private final String baseUrl;

    private static final int MAX_IMAGE_WIDTH = 8192;

    private static final int MAX_IMAGE_HEIGHT = 8192;

    private static final long MAX_IMAGE_PIXELS = 25000000L;

    public FileStorageService(

            @Value("${portfolio.upload.directory}")
            String uploadDirectory,

            @Value("${portfolio.upload.max-file-size}")
            long maxFileSize,

            @Value("${portfolio.upload.base-url}")
            String baseUrl

    ) {

        this.uploadDirectory = Paths
                .get(uploadDirectory)
                .toAbsolutePath()
                .normalize();

        this.maxFileSize = maxFileSize;

        this.baseUrl = baseUrl.replaceAll("/+$", "");
    }

    // Create upload directory during startup

    @PostConstruct
    public void initializeStorage() {

        try {

            Files.createDirectories(uploadDirectory);

        } catch (IOException exception) {

            throw new IllegalStateException(
                    "Unable to initialize project image storage.",
                    exception
            );
        }
    }

    // Upload project screenshot

    public String storeProjectImage(MultipartFile file) {

        validateFile(file);

        try {

            byte[] imageBytes = file.getBytes();

            String imageFormat = detectImageFormat(imageBytes);

            validateImageContent(imageBytes, imageFormat);

            String fileName = UUID.randomUUID()
                    + "."
                    + imageFormat;

            Path destination = uploadDirectory
                    .resolve(fileName)
                    .normalize();

            if (!destination.getParent().equals(uploadDirectory)) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Invalid file destination."
                );
            }

            Files.write(
                    destination,
                    imageBytes,
                    StandardOpenOption.CREATE_NEW,
                    StandardOpenOption.WRITE
            );

            return baseUrl
                    + "/uploads/projects/"
                    + fileName;

        } catch (IOException exception) {

            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Unable to store project screenshot.",
                    exception
            );
        }
    }

    // Basic file validation

    private void validateFile(MultipartFile file) {

        if (file == null || file.isEmpty()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please select an image file."
            );
        }

        if (file.getSize() > maxFileSize) {

            throw new ResponseStatusException(
                    HttpStatus.PAYLOAD_TOO_LARGE,
                    "Image size must not exceed 5 MB."
            );
        }

        String contentType = file.getContentType();

        if (contentType == null) {

            throw new ResponseStatusException(
                    HttpStatus.UNSUPPORTED_MEDIA_TYPE,
                    "Unable to identify image type."
            );
        }

        contentType = contentType.toLowerCase(Locale.ROOT);

        if (!contentType.equals("image/jpeg")
                && !contentType.equals("image/png")
                && !contentType.equals("image/webp")) {

            throw new ResponseStatusException(
                    HttpStatus.UNSUPPORTED_MEDIA_TYPE,
                    "Only JPG, JPEG, PNG and WebP images are allowed."
            );
        }
    }

    // Detect actual image format using file signatures

    private String detectImageFormat(byte[] bytes) {

        // JPEG signature

        if (bytes.length >= 3
                && (bytes[0] & 0xFF) == 0xFF
                && (bytes[1] & 0xFF) == 0xD8
                && (bytes[2] & 0xFF) == 0xFF) {

            return "jpg";
        }

        // PNG signature

        if (bytes.length >= 8
                && (bytes[0] & 0xFF) == 0x89
                && bytes[1] == 0x50
                && bytes[2] == 0x4E
                && bytes[3] == 0x47
                && bytes[4] == 0x0D
                && bytes[5] == 0x0A
                && bytes[6] == 0x1A
                && bytes[7] == 0x0A) {

            return "png";
        }

        // WebP signature

        if (bytes.length >= 16
                && bytes[0] == 'R'
                && bytes[1] == 'I'
                && bytes[2] == 'F'
                && bytes[3] == 'F'
                && bytes[8] == 'W'
                && bytes[9] == 'E'
                && bytes[10] == 'B'
                && bytes[11] == 'P') {

            return "webp";
        }

        throw new ResponseStatusException(
                HttpStatus.UNSUPPORTED_MEDIA_TYPE,
                "Invalid or unsupported image format."
        );
    }

    // Validate actual image content and dimensions

    private void validateImageContent(
            byte[] bytes,
            String expectedFormat
    ) {

        try (
                ByteArrayInputStream input =
                        new ByteArrayInputStream(bytes);

                ImageInputStream imageInput =
                        ImageIO.createImageInputStream(input)
        ) {

            if (imageInput == null) {

                throw invalidImage();
            }

            Iterator<ImageReader> readers =
                    ImageIO.getImageReaders(imageInput);

            if (!readers.hasNext()) {

                throw new ResponseStatusException(
                        HttpStatus.UNSUPPORTED_MEDIA_TYPE,
                        "Image decoder unavailable for this format."
                );
            }

            ImageReader reader = readers.next();

            try {

                reader.setInput(imageInput, true, true);

                String actualFormat = reader
                        .getFormatName()
                        .toLowerCase(Locale.ROOT);

                if (actualFormat.equals("jpeg")) {

                    actualFormat = "jpg";
                }

                if (!actualFormat.equals(expectedFormat)) {

                    throw invalidImage();
                }

                int width = reader.getWidth(0);

                int height = reader.getHeight(0);

                if (width <= 0
                        || height <= 0
                        || width > MAX_IMAGE_WIDTH
                        || height > MAX_IMAGE_HEIGHT
                        || (long) width * height > MAX_IMAGE_PIXELS) {

                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Image dimensions exceed the allowed limit."
                    );
                }

                BufferedImage decodedImage = reader.read(0);

                if (decodedImage == null) {

                    throw invalidImage();
                }

                decodedImage.flush();

            } finally {

                reader.dispose();
            }

        } catch (IOException exception) {

            throw invalidImage();
        }
    }

    // Common invalid image response

    private ResponseStatusException invalidImage() {

        return new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "The selected file is not a valid image."
        );
    }

    // Return configured storage directory

    public Path getUploadDirectory() {

        return uploadDirectory;
    }
}