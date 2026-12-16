const API_BASE_URL = (
    import.meta.env.VITE_API_BASE_URL ||
    'http://localhost:8080'
).replace(/\/+$/, '');

const UPLOAD_API_URL =
    `${API_BASE_URL}/api/admin/uploads/project-image`;

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
    'image/jpeg',
    'image/png',
];

// ========================================
// RESPONSE INTERFACE
// ========================================

export interface UploadResponse {
    success: boolean;
    message: string;
    imageUrl: string;
}

// ========================================
// FILE VALIDATION
// ========================================

export function validateImageFile(file: File): void {

    if (file.size === 0) {
        throw new Error(
            'The selected image is empty.'
        );
    }

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        throw new Error(
            'Only JPG, JPEG and PNG images are allowed.'
        );
    }

    if (file.size > MAX_FILE_SIZE) {
        throw new Error(
            'Image size must not exceed 5 MB.'
        );
    }
}

// ========================================
// SESSION EXPIRATION
// ========================================

function handleSessionExpired(): never {

    sessionStorage.removeItem('adminToken');

    sessionStorage.removeItem('adminName');

    window.location.replace('/admin');

    throw new Error(
        'Admin session expired. Please login again.'
    );
}

// ========================================
// PROJECT SCREENSHOT UPLOAD
// ========================================

export async function uploadProjectImage(
    file: File
): Promise<UploadResponse> {

    // Validate selected image

    validateImageFile(file);

    // Retrieve JWT token

    const token = sessionStorage.getItem('adminToken');

    if (!token) {
        handleSessionExpired();
    }

    // Create multipart form data

    const formData = new FormData();

    formData.append('file', file);

    // Send upload request

    const response = await fetch(UPLOAD_API_URL, {

        method: 'POST',

        headers: {
            Authorization: `Bearer ${token}`,
        },

        body: formData,
    });

    // Handle authentication failure

    if (response.status === 401) {
        handleSessionExpired();
    }

    if (response.status === 403) {
        throw new Error(
            'You do not have permission to upload images.'
        );
    }

    // Handle oversized files

    if (response.status === 413) {
        throw new Error(
            'Image size must not exceed 5 MB.'
        );
    }

    // Handle unsupported images

    if (response.status === 415) {
        throw new Error(
            'Invalid or unsupported image format.'
        );
    }

    // Parse backend response

    const data = await response.json().catch(() => null);

    if (!response.ok) {

        throw new Error(
            data?.message ||
            `Image upload failed (${response.status}).`
        );
    }

    // Validate successful response

    if (
        !data ||
        data.success !== true ||
        typeof data.imageUrl !== 'string' ||
        !data.imageUrl.trim()
    ) {
        throw new Error(
            'Invalid response received from upload server.'
        );
    }

    return data as UploadResponse;
}

// ========================================
// FORMAT FILE SIZE
// ========================================

export function formatFileSize(bytes: number): string {

    if (bytes === 0) {
        return '0 B';
    }

    if (bytes < 1024) {
        return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toFixed(2)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}