const API_BASE_URL = (
    import.meta.env.VITE_API_BASE_URL ||
    'http://localhost:8080'
).replace(/\/+$/, '')

const ADMIN_API_URL = `${API_BASE_URL}/api/admin/projects`
const PUBLIC_API_URL = `${API_BASE_URL}/api/projects`

// Project interface

export interface Project {
    id: number
    title: string
    shortDescription: string
    description: string | null
    technologies: string
    imageUrl: string | null
    githubUrl: string | null
    liveUrl: string | null
    category: string | null
    featured: boolean
    visible: boolean
    displayOrder: number
    createdAt: string
    updatedAt: string
}

// Project request interface

export interface ProjectRequest {
    title: string
    shortDescription: string
    description: string
    technologies: string
    imageUrl: string
    githubUrl: string
    liveUrl: string
    category: string
    featured: boolean
    visible: boolean
    displayOrder: number
}

// Project statistics interface

export interface ProjectStats {
    totalProjects: number
    visibleProjects: number
    hiddenProjects: number
    featuredProjects: number
}

// Delete response interface

interface DeleteResponse {
    success: boolean
    message: string
}

// Handle expired admin session

function handleSessionExpired(): never {

    sessionStorage.removeItem('adminToken')
    sessionStorage.removeItem('adminName')

    window.location.replace('/admin')

    throw new Error('Admin session expired. Please login again.')
}

// Common response handler

async function handleResponse<T>(
    response: Response
): Promise<T> {

    if (!response.ok) {

        const errorData = await response.json()
            .catch(() => null)

        throw new Error(
            errorData?.message ||
            `Request failed: ${response.status}`
        )
    }

    return response.json() as Promise<T>
}

// Common authenticated admin API request

async function adminRequest<T>(
    endpoint: string = '',
    method: string = 'GET',
    body?: ProjectRequest
): Promise<T> {

    const token = sessionStorage.getItem('adminToken')

    if (!token) {
        handleSessionExpired()
    }

    const headers: Record<string, string> = {
        Authorization: `Bearer ${token}`
    }

    if (body !== undefined) {
        headers['Content-Type'] = 'application/json'
    }

    const response = await fetch(
        `${ADMIN_API_URL}${endpoint}`,
        {
            method,
            headers,
            body: body !== undefined
                ? JSON.stringify(body)
                : undefined
        }
    )

    if (response.status === 401) {
        handleSessionExpired()
    }

    if (response.status === 403) {
        throw new Error('Access denied.')
    }

    return handleResponse<T>(response)
}

// Common public API request

async function publicRequest<T>(
    endpoint: string = ''
): Promise<T> {

    const response = await fetch(
        `${PUBLIC_API_URL}${endpoint}`
    )

    return handleResponse<T>(response)
}

// =====================================
// ADMIN PROJECT APIs
// =====================================

// Get all projects

export function getAllProjects() {

    return adminRequest<Project[]>()
}

// Get project statistics

export function getProjectStats() {

    return adminRequest<ProjectStats>('/stats')
}

// Get single project

export function getProjectById(id: number) {

    return adminRequest<Project>(`/${id}`)
}

// Create project

export function createProject(
    project: ProjectRequest
) {

    return adminRequest<Project>(
        '',
        'POST',
        project
    )
}

// Update project

export function updateProject(
    id: number,
    project: ProjectRequest
) {

    return adminRequest<Project>(
        `/${id}`,
        'PUT',
        project
    )
}

// Update project visibility

export function updateProjectVisibility(
    id: number,
    visible: boolean
) {

    return adminRequest<Project>(
        `/${id}/visibility?visible=${visible}`,
        'PATCH'
    )
}

// Update featured status

export function updateProjectFeatured(
    id: number,
    featured: boolean
) {

    return adminRequest<Project>(
        `/${id}/featured?featured=${featured}`,
        'PATCH'
    )
}

// Delete project

export function deleteProject(id: number) {

    return adminRequest<DeleteResponse>(
        `/${id}`,
        'DELETE'
    )
}

// =====================================
// PUBLIC PORTFOLIO APIs
// =====================================

// Get all visible projects

export function getVisibleProjects() {

    return publicRequest<Project[]>()
}

// Get featured visible projects

export function getFeaturedProjects() {

    return publicRequest<Project[]>('/featured')
}

// Get single visible project

export function getVisibleProjectById(
    id: number
) {

    return publicRequest<Project>(`/${id}`)
}