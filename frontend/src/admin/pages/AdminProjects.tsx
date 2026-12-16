import {
    useState,
    useEffect,
    useCallback,
    useRef,
} from 'react';

import type { FormEvent, ChangeEvent } from 'react';

import {
    Code2,
    Plus,
    Search,
    RefreshCw,
    Pencil,
    Trash2,
    Eye,
    EyeOff,
    Star,
    X,
    CheckCircle,
    AlertCircle,
    FolderOpen,
    GitBranch,
    ExternalLink,
    Save,
    Upload,
    Image as ImageIcon,
} from 'lucide-react';

import {
    getAllProjects,
    createProject,
    updateProject,
    deleteProject,
    updateProjectVisibility,
    updateProjectFeatured,
} from '../services/projectService';

import type {
    Project,
    ProjectRequest,
} from '../services/projectService';

import {
    uploadProjectImage,
    validateImageFile,
    formatFileSize,
} from '../services/uploadService';

import '../styles/AdminProjects.css';

// ========================================
// TYPES AND DEFAULT VALUES
// ========================================

type ProjectFilter =
    | 'all'
    | 'visible'
    | 'hidden'
    | 'featured';

const emptyForm: ProjectRequest = {
    title: '',
    shortDescription: '',
    description: '',
    technologies: '',
    imageUrl: '',
    githubUrl: '',
    liveUrl: '',
    category: '',
    featured: false,
    visible: true,
    displayOrder: 0,
};

// ========================================
// URL VALIDATION
// ========================================

function isValidHttpUrl(value: string): boolean {

    if (!value.trim()) {
        return true;
    }

    try {
        const url = new URL(value);

        return (
            url.protocol === 'http:' ||
            url.protocol === 'https:'
        );
    } catch {
        return false;
    }
}

function safeExternalUrl(
    value: string | null
): string | undefined {

    if (!value || !isValidHttpUrl(value)) {
        return undefined;
    }

    return value;
}

// ========================================
// PROJECT IMAGE COMPONENT
// ========================================

function ProjectImage({
    src,
    title,
}: {
    src: string | null;
    title: string;
}) {

    const [failed, setFailed] = useState(false);

    useEffect(() => {
        setFailed(false);
    }, [src]);

    if (!src || failed) {
        return (
            <div className="project-image-placeholder">
                <Code2 size={42} />
                <span>NO SCREENSHOT</span>
            </div>
        );
    }

    return (
        <img
            src={src}
            alt={title}
            loading="lazy"
            onError={() => setFailed(true)}
        />
    );
}

// ========================================
// MAIN COMPONENT
// ========================================

function AdminProjects() {

    const [projects, setProjects] =
        useState<Project[]>([]);

    const [loading, setLoading] = useState(true);

    const [actionLoading, setActionLoading] =
        useState(false);

    const [error, setError] = useState('');

    const [success, setSuccess] = useState('');

    const [search, setSearch] = useState('');

    const [filter, setFilter] =
        useState<ProjectFilter>('all');

    const [formOpen, setFormOpen] = useState(false);

    const [editingProject, setEditingProject] =
        useState<Project | null>(null);

    const [deleteTarget, setDeleteTarget] =
        useState<Project | null>(null);

    const [form, setForm] =
        useState<ProjectRequest>({ ...emptyForm });

    // ========================================
    // IMAGE UPLOAD STATES
    // ========================================

    const [selectedFile, setSelectedFile] =
        useState<File | null>(null);

    const [previewUrl, setPreviewUrl] = useState('');

    const [uploading, setUploading] = useState(false);

    const [uploadError, setUploadError] = useState('');

    const [uploadSuccess, setUploadSuccess] =
        useState('');

    const [previewFailed, setPreviewFailed] =
        useState(false);

    const fileInputRef =
        useRef<HTMLInputElement>(null);

    // ========================================
    // LOAD PROJECTS
    // ========================================

    const loadProjects = useCallback(async () => {

        setLoading(true);
        setError('');

        try {

            const data = await getAllProjects();

            setProjects(data);

        } catch (err) {

            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to load projects.'
            );

        } finally {

            setLoading(false);
        }

    }, []);

    useEffect(() => {

        void loadProjects();

    }, [loadProjects]);

    // ========================================
    // AUTO CLEAR SUCCESS MESSAGE
    // ========================================

    useEffect(() => {

        if (!success) {
            return;
        }

        const timer = window.setTimeout(() => {

            setSuccess('');

        }, 4000);

        return () => window.clearTimeout(timer);

    }, [success]);

    // ========================================
    // LOCAL IMAGE PREVIEW
    // ========================================

    useEffect(() => {

        if (!selectedFile) {

            setPreviewUrl('');
            return;
        }

        const objectUrl =
            URL.createObjectURL(selectedFile);

        setPreviewUrl(objectUrl);

        return () => {

            URL.revokeObjectURL(objectUrl);
        };

    }, [selectedFile]);

    const currentPreview =
        previewUrl || form.imageUrl;

    useEffect(() => {

        setPreviewFailed(false);

    }, [currentPreview]);

    // ========================================
    // PROJECT STATISTICS
    // ========================================

    const totalProjects = projects.length;

    const visibleProjects = projects.filter(
        project => project.visible
    ).length;

    const hiddenProjects = projects.filter(
        project => !project.visible
    ).length;

    const featuredProjects = projects.filter(
        project => project.featured
    ).length;

    // ========================================
    // SEARCH AND FILTER
    // ========================================

    const filteredProjects = projects.filter(
        project => {

            const query = search
                .trim()
                .toLowerCase();

            const searchableText = [
                project.title,
                project.shortDescription,
                project.description,
                project.technologies,
                project.category,
            ]
                .filter(Boolean)
                .join(' ')
                .toLowerCase();

            const matchesSearch =
                searchableText.includes(query);

            let matchesFilter = true;

            if (filter === 'visible') {
                matchesFilter = project.visible;
            }

            if (filter === 'hidden') {
                matchesFilter = !project.visible;
            }

            if (filter === 'featured') {
                matchesFilter = project.featured;
            }

            return matchesSearch && matchesFilter;
        }
    );

    // ========================================
    // FORM HELPERS
    // ========================================

    function updateField<K extends keyof ProjectRequest>(
        field: K,
        value: ProjectRequest[K]
    ) {

        setForm(previous => ({
            ...previous,
            [field]: value,
        }));
    }

    function resetUploadState() {

        setSelectedFile(null);

        setPreviewUrl('');

        setUploadError('');

        setUploadSuccess('');

        setPreviewFailed(false);

        if (fileInputRef.current) {

            fileInputRef.current.value = '';
        }
    }

    function openAddForm() {

        setEditingProject(null);

        setForm({ ...emptyForm });

        setError('');

        resetUploadState();

        setFormOpen(true);
    }

    function openEditForm(project: Project) {

        setEditingProject(project);

        setForm({
            title: project.title,
            shortDescription: project.shortDescription,
            description: project.description || '',
            technologies: project.technologies,
            imageUrl: project.imageUrl || '',
            githubUrl: project.githubUrl || '',
            liveUrl: project.liveUrl || '',
            category: project.category || '',
            featured: project.featured,
            visible: project.visible,
            displayOrder: project.displayOrder,
        });

        setError('');

        resetUploadState();

        setFormOpen(true);
    }

    function closeForm() {

        if (actionLoading || uploading) {
            return;
        }

        setFormOpen(false);

        setEditingProject(null);

        setForm({ ...emptyForm });

        setError('');

        resetUploadState();
    }

    // ========================================
    // IMAGE FILE SELECTION
    // ========================================

    function handleFileSelection(
        event: ChangeEvent<HTMLInputElement>
    ) {

        const file = event.target.files?.[0];

        if (!file) {
            return;
        }

        setUploadError('');

        setUploadSuccess('');

        try {

            validateImageFile(file);

            setSelectedFile(file);

            setPreviewFailed(false);

        } catch (err) {

            setSelectedFile(null);

            setUploadError(
                err instanceof Error
                    ? err.message
                    : 'Invalid image file.'
            );

            event.target.value = '';
        }
    }

    // ========================================
    // UPLOAD SELECTED IMAGE
    // ========================================

    async function handleImageUpload() {

        if (!selectedFile || uploading) {
            return;
        }

        setUploading(true);

        setUploadError('');

        setUploadSuccess('');

        try {

            const response =
                await uploadProjectImage(selectedFile);

            updateField(
                'imageUrl',
                response.imageUrl
            );

            setSelectedFile(null);

            setUploadSuccess(
                'Screenshot uploaded successfully.'
            );

            if (fileInputRef.current) {

                fileInputRef.current.value = '';
            }

        } catch (err) {

            setUploadError(
                err instanceof Error
                    ? err.message
                    : 'Screenshot upload failed.'
            );

        } finally {

            setUploading(false);
        }
    }

    // ========================================
    // REMOVE IMAGE FROM FORM
    // ========================================

    function handleRemoveImage() {

        if (uploading || actionLoading) {
            return;
        }

        resetUploadState();

        updateField('imageUrl', '');
    }

    function handleImageUrlChange(value: string) {

        resetUploadState();

        updateField('imageUrl', value);
    }

    // ========================================
    // CREATE OR UPDATE PROJECT
    // ========================================

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>
    ) {

        event.preventDefault();

        if (actionLoading || uploading) {
            return;
        }

        setError('');

        setUploadError('');

        if (selectedFile) {

            setUploadError(
                'Upload or remove the selected screenshot before saving.'
            );

            return;
        }

        const payload: ProjectRequest = {
            ...form,
            title: form.title.trim(),
            shortDescription:
                form.shortDescription.trim(),
            description: form.description.trim(),
            technologies: form.technologies.trim(),
            imageUrl: form.imageUrl.trim(),
            githubUrl: form.githubUrl.trim(),
            liveUrl: form.liveUrl.trim(),
            category: form.category.trim(),
        };

        if (
            !payload.title ||
            !payload.shortDescription ||
            !payload.technologies
        ) {

            setError(
                'Title, short description and technologies are required.'
            );

            return;
        }

        if (
            !isValidHttpUrl(payload.githubUrl) ||
            !isValidHttpUrl(payload.liveUrl) ||
            !isValidHttpUrl(payload.imageUrl)
        ) {

            setError(
                'Please enter valid HTTP or HTTPS URLs.'
            );

            return;
        }

        if (
            !Number.isInteger(payload.displayOrder) ||
            payload.displayOrder < 0 ||
            payload.displayOrder > 2147483647
        ) {

            setError(
                'Display order must be a valid non-negative integer.'
            );

            return;
        }

        setActionLoading(true);

        try {

            if (editingProject) {

                await updateProject(
                    editingProject.id,
                    payload
                );

                setSuccess(
                    'Project updated successfully.'
                );

            } else {

                await createProject(payload);

                setSuccess(
                    'Project created successfully.'
                );
            }

            setFormOpen(false);

            setEditingProject(null);

            setForm({ ...emptyForm });

            resetUploadState();

            await loadProjects();

        } catch (err) {

            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to save project.'
            );

        } finally {

            setActionLoading(false);
        }
    }

    // ========================================
    // VISIBILITY TOGGLE
    // ========================================

    async function handleVisibility(
        project: Project
    ) {

        setActionLoading(true);

        setError('');

        try {

            const updated =
                await updateProjectVisibility(
                    project.id,
                    !project.visible
                );

            setProjects(previous =>
                previous.map(item =>
                    item.id === updated.id
                        ? updated
                        : item
                )
            );

            setSuccess(
                updated.visible
                    ? 'Project is now visible.'
                    : 'Project is now hidden.'
            );

        } catch (err) {

            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to update visibility.'
            );

        } finally {

            setActionLoading(false);
        }
    }

    // ========================================
    // FEATURED TOGGLE
    // ========================================

    async function handleFeatured(
        project: Project
    ) {

        setActionLoading(true);

        setError('');

        try {

            const updated =
                await updateProjectFeatured(
                    project.id,
                    !project.featured
                );

            setProjects(previous =>
                previous.map(item =>
                    item.id === updated.id
                        ? updated
                        : item
                )
            );

            setSuccess(
                updated.featured
                    ? 'Project marked as featured.'
                    : 'Project removed from featured.'
            );

        } catch (err) {

            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to update featured status.'
            );

        } finally {

            setActionLoading(false);
        }
    }

    // ========================================
    // DELETE PROJECT
    // ========================================

    async function handleDelete() {

        if (!deleteTarget) {
            return;
        }

        setActionLoading(true);

        setError('');

        try {

            await deleteProject(deleteTarget.id);

            setProjects(previous =>
                previous.filter(
                    project =>
                        project.id !== deleteTarget.id
                )
            );

            setDeleteTarget(null);

            setSuccess(
                'Project deleted successfully.'
            );

        } catch (err) {

            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to delete project.'
            );

        } finally {

            setActionLoading(false);
        }
    }

    // ========================================
    // USER INTERFACE
    // ========================================

    return (

        <div className="terminal-projects-page">

            {/* PAGE HEADER */}

            <div className="projects-page-header">

                <div>

                    <h1>&gt; Projects Management</h1>

                    <p>
                        // Create, update and manage
                        portfolio projects.
                    </p>

                </div>

                <div className="projects-header-actions">

                    <button
                        className="project-secondary-btn"
                        onClick={() => void loadProjects()}
                        disabled={loading || actionLoading}
                    >
                        <RefreshCw size={17} />
                        REFRESH
                    </button>

                    <button
                        className="project-primary-btn"
                        onClick={openAddForm}
                        disabled={actionLoading}
                    >
                        <Plus size={18} />
                        ADD PROJECT
                    </button>

                </div>

            </div>

            {/* STATISTICS */}

            <div className="projects-stats-grid">

                <div className="project-stat-box">

                    <div>
                        <Code2 size={22} />
                        TOTAL PROJECTS
                    </div>

                    <h2>{loading ? '—' : totalProjects}</h2>

                </div>

                <div className="project-stat-box">

                    <div>
                        <Eye size={22} />
                        VISIBLE
                    </div>

                    <h2>{loading ? '—' : visibleProjects}</h2>

                </div>

                <div className="project-stat-box amber">

                    <div>
                        <EyeOff size={22} />
                        HIDDEN
                    </div>

                    <h2>{loading ? '—' : hiddenProjects}</h2>

                </div>

                <div className="project-stat-box amber">

                    <div>
                        <Star size={22} />
                        FEATURED
                    </div>

                    <h2>{loading ? '—' : featuredProjects}</h2>

                </div>

            </div>

            {/* ALERTS */}

            {success && (

                <div
                    className="project-alert success"
                    role="status"
                >

                    <CheckCircle size={20} />

                    <span>{success}</span>

                    <button
                        type="button"
                        aria-label="Dismiss success message"
                        onClick={() => setSuccess('')}
                    >
                        <X size={18} />
                    </button>

                </div>

            )}

            {error && !formOpen && !deleteTarget && (

                <div
                    className="project-alert error"
                    role="alert"
                >

                    <AlertCircle size={20} />

                    <span>{error}</span>

                    <button
                        type="button"
                        aria-label="Dismiss error"
                        onClick={() => setError('')}
                    >
                        <X size={18} />
                    </button>

                </div>

            )}

            {/* PROJECT MANAGEMENT PANEL */}

            <section className="projects-management-panel">

                <div className="projects-toolbar">

                    <div className="projects-search">

                        <Search size={19} />

                        <input
                            type="search"
                            aria-label="Search projects"
                            placeholder="Search projects..."
                            value={search}
                            onChange={event =>
                                setSearch(event.target.value)
                            }
                        />

                    </div>

                    <div className="projects-filter-buttons">

                        {(
                            [
                                'all',
                                'visible',
                                'hidden',
                                'featured',
                            ] as ProjectFilter[]
                        ).map(item => (

                            <button
                                key={item}
                                className={
                                    filter === item
                                        ? 'active'
                                        : ''
                                }
                                onClick={() => setFilter(item)}
                                aria-pressed={filter === item}
                            >
                                {item.toUpperCase()}
                            </button>

                        ))}

                    </div>

                </div>

                {/* LOADING STATE */}

                {loading ? (

                    <div className="projects-empty-state">

                        <RefreshCw size={40} />

                        <h3>Loading projects...</h3>

                        <p>
                            Fetching project data from server.
                        </p>

                    </div>

                ) : filteredProjects.length === 0 ? (

                    <div className="projects-empty-state">

                        <FolderOpen size={55} />

                        <h3>No projects found</h3>

                        <p>
                            {error
                                ? 'Unable to retrieve project data.'
                                : projects.length === 0
                                    ? 'Add your first portfolio project.'
                                    : 'Try changing your search or filter.'}
                        </p>

                        {projects.length === 0 && !error && (

                            <button
                                className="project-primary-btn"
                                onClick={openAddForm}
                            >
                                <Plus size={18} />
                                ADD FIRST PROJECT
                            </button>

                        )}

                    </div>

                ) : (

                    <div className="projects-card-grid">

                        {filteredProjects.map(project => (

                            <article
                                className="admin-project-card"
                                key={project.id}
                            >

                                {/* PROJECT IMAGE */}

                                <div className="admin-project-image">

                                    <ProjectImage
                                        src={project.imageUrl}
                                        title={project.title}
                                    />

                                    <div className="project-image-badges">

                                        <span
                                            className={
                                                `project-status ${
                                                    project.visible
                                                        ? 'visible'
                                                        : 'hidden'
                                                }`
                                            }
                                        >
                                            {project.visible
                                                ? 'VISIBLE'
                                                : 'HIDDEN'}
                                        </span>

                                        {project.featured && (

                                            <span className="project-featured-badge">

                                                <Star size={13} />

                                                FEATURED

                                            </span>

                                        )}

                                    </div>

                                </div>

                                {/* PROJECT INFORMATION */}

                                <div className="admin-project-body">

                                    <div className="project-card-meta">

                                        <span>
                                            #{project.id}
                                        </span>

                                        <span>
                                            ORDER: {project.displayOrder}
                                        </span>

                                    </div>

                                    <h3>{project.title}</h3>

                                    {project.category && (

                                        <span className="project-category">
                                            {project.category}
                                        </span>

                                    )}

                                    <p className="project-description">

                                        {project.shortDescription}

                                    </p>

                                    <div className="project-tech-list">

                                        {project.technologies
                                            .split(',')
                                            .map(tech => tech.trim())
                                            .filter(Boolean)
                                            .map((tech, index) => (

                                                <span
                                                    key={`${tech}-${index}`}
                                                >
                                                    {tech}
                                                </span>

                                            ))}

                                    </div>

                                    <div className="project-external-links">

                                        {safeExternalUrl(project.githubUrl) && (

                                            <a
                                                href={safeExternalUrl(
                                                    project.githubUrl
                                                )}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >

                                                <GitBranch size={16} />

                                                SOURCE

                                            </a>

                                        )}

                                        {safeExternalUrl(project.liveUrl) && (

                                            <a
                                                href={safeExternalUrl(
                                                    project.liveUrl
                                                )}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >

                                                <ExternalLink size={16} />

                                                LIVE DEMO

                                            </a>

                                        )}

                                    </div>

                                </div>

                                {/* PROJECT ACTIONS */}

                                <div className="project-card-actions">

                                    <button
                                        onClick={() =>
                                            openEditForm(project)
                                        }
                                        disabled={actionLoading}
                                        title="Edit project"
                                    >

                                        <Pencil size={17} />

                                        EDIT

                                    </button>

                                    <button
                                        onClick={() =>
                                            void handleVisibility(project)
                                        }
                                        disabled={actionLoading}
                                        title={
                                            project.visible
                                                ? 'Hide project'
                                                : 'Show project'
                                        }
                                        aria-label={
                                            project.visible
                                                ? 'Hide project'
                                                : 'Show project'
                                        }
                                    >

                                        {project.visible
                                            ? <EyeOff size={18} />
                                            : <Eye size={18} />}

                                    </button>

                                    <button
                                        className={
                                            project.featured
                                                ? 'featured-active'
                                                : ''
                                        }
                                        onClick={() =>
                                            void handleFeatured(project)
                                        }
                                        disabled={actionLoading}
                                        title="Toggle featured"
                                        aria-label="Toggle featured"
                                        aria-pressed={project.featured}
                                    >

                                        <Star
                                            size={18}
                                            fill={
                                                project.featured
                                                    ? 'currentColor'
                                                    : 'none'
                                            }
                                        />

                                    </button>

                                    <button
                                        className="project-delete-btn"
                                        onClick={() => {

                                            setError('');

                                            setDeleteTarget(project);
                                        }}
                                        disabled={actionLoading}
                                        title="Delete project"
                                        aria-label="Delete project"
                                    >

                                        <Trash2 size={18} />

                                    </button>

                                </div>

                            </article>

                        ))}

                    </div>

                )}

                <div className="projects-panel-footer">

                    Showing {filteredProjects.length}
                    {' '}of {projects.length} projects

                </div>

            </section>

            {/* ADD / EDIT PROJECT MODAL */}

            {formOpen && (

                <div className="project-modal-overlay">

                    <div
                        className="project-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="project-form-title"
                    >

                        <div className="project-modal-header">

                            <h2 id="project-form-title">

                                &gt; {editingProject
                                    ? 'Edit Project'
                                    : 'Add New Project'}

                            </h2>

                            <button
                                type="button"
                                onClick={closeForm}
                                disabled={
                                    actionLoading || uploading
                                }
                                aria-label="Close project form"
                            >
                                <X size={23} />
                            </button>

                        </div>

                        <form onSubmit={handleSubmit}>

                            <div className="project-modal-body">

                                {error && (

                                    <div
                                        className="project-alert error"
                                        role="alert"
                                    >

                                        <AlertCircle size={18} />

                                        <span>{error}</span>

                                    </div>

                                )}

                                <div className="project-form-grid">

                                    {/* TITLE */}

                                    <label className="project-form-field full-width">

                                        <span>PROJECT TITLE *</span>

                                        <input
                                            type="text"
                                            required
                                            autoFocus
                                            maxLength={150}
                                            value={form.title}
                                            placeholder="Enter project title"
                                            onChange={event =>
                                                updateField(
                                                    'title',
                                                    event.target.value
                                                )
                                            }
                                        />

                                    </label>

                                    {/* CATEGORY */}

                                    <label className="project-form-field">

                                        <span>CATEGORY</span>

                                        <input
                                            type="text"
                                            maxLength={100}
                                            value={form.category}
                                            placeholder="Full Stack"
                                            onChange={event =>
                                                updateField(
                                                    'category',
                                                    event.target.value
                                                )
                                            }
                                        />

                                    </label>

                                    {/* DISPLAY ORDER */}

                                    <label className="project-form-field">

                                        <span>DISPLAY ORDER</span>

                                        <input
                                            type="number"
                                            required
                                            min={0}
                                            max={2147483647}
                                            step={1}
                                            value={form.displayOrder}
                                            onChange={event =>
                                                updateField(
                                                    'displayOrder',
                                                    Number(event.target.value)
                                                )
                                            }
                                        />

                                    </label>

                                    {/* SHORT DESCRIPTION */}

                                    <label className="project-form-field full-width">

                                        <span>SHORT DESCRIPTION *</span>

                                        <textarea
                                            required
                                            rows={3}
                                            maxLength={300}
                                            value={form.shortDescription}
                                            placeholder="Brief project description"
                                            onChange={event =>
                                                updateField(
                                                    'shortDescription',
                                                    event.target.value
                                                )
                                            }
                                        />

                                        <small>
                                            {form.shortDescription.length}/300
                                        </small>

                                    </label>

                                    {/* FULL DESCRIPTION */}

                                    <label className="project-form-field full-width">

                                        <span>FULL DESCRIPTION</span>

                                        <textarea
                                            rows={6}
                                            maxLength={10000}
                                            value={form.description}
                                            placeholder="Detailed project information"
                                            onChange={event =>
                                                updateField(
                                                    'description',
                                                    event.target.value
                                                )
                                            }
                                        />

                                    </label>

                                    {/* TECHNOLOGIES */}

                                    <label className="project-form-field full-width">

                                        <span>TECHNOLOGIES *</span>

                                        <input
                                            type="text"
                                            required
                                            maxLength={1000}
                                            value={form.technologies}
                                            placeholder="React, Spring Boot, MySQL"
                                            onChange={event =>
                                                updateField(
                                                    'technologies',
                                                    event.target.value
                                                )
                                            }
                                        />

                                        <small>
                                            Separate technologies with commas.
                                        </small>

                                    </label>

                                    {/* SCREENSHOT UPLOAD */}

                                    <div className="project-form-field full-width">

                                        <span>PROJECT SCREENSHOT</span>

                                        <div className="project-upload-section">

                                            <input
                                                ref={fileInputRef}
                                                type="file"
                                                accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                                                hidden
                                                onChange={handleFileSelection}
                                                disabled={
                                                    uploading ||
                                                    actionLoading
                                                }
                                            />

                                            <div className="project-upload-dropzone">

                                                <Upload size={35} />

                                                <h3>
                                                    Select Project Screenshot
                                                </h3>

                                                <p>
                                                    JPG, JPEG, PNG — Maximum 5 MB
                                                </p>

                                                <button
                                                    type="button"
                                                    className="project-primary-btn"
                                                    onClick={() =>
                                                        fileInputRef.current?.click()
                                                    }
                                                    disabled={
                                                        uploading ||
                                                        actionLoading
                                                    }
                                                >

                                                    <ImageIcon size={18} />

                                                    CHOOSE IMAGE

                                                </button>

                                            </div>

                                            {/* SELECTED FILE INFORMATION */}

                                            {selectedFile && (

                                                <div className="project-selected-file">

                                                    <ImageIcon size={24} />

                                                    <div>

                                                        <strong>
                                                            {selectedFile.name}
                                                        </strong>

                                                        <small>
                                                            {formatFileSize(
                                                                selectedFile.size
                                                            )}
                                                        </small>

                                                    </div>

                                                    <button
                                                        type="button"
                                                        aria-label="Cancel selected image"
                                                        disabled={uploading}
                                                        onClick={resetUploadState}
                                                    >

                                                        <X size={18} />

                                                    </button>

                                                </div>

                                            )}

                                            {/* IMAGE PREVIEW */}

                                            {currentPreview && (

                                                <div className="project-upload-preview">

                                                    <div className="project-preview-header">

                                                        <span>
                                                            IMAGE PREVIEW
                                                        </span>

                                                        <button
                                                            type="button"
                                                            onClick={handleRemoveImage}
                                                            disabled={
                                                                uploading ||
                                                                actionLoading
                                                            }
                                                            aria-label="Remove screenshot"
                                                        >

                                                            <Trash2 size={17} />

                                                            REMOVE

                                                        </button>

                                                    </div>

                                                    {previewFailed ? (

                                                        <div className="project-preview-error">

                                                            <AlertCircle size={24} />

                                                            Unable to display image.

                                                        </div>

                                                    ) : (

                                                        <img
                                                            src={currentPreview}
                                                            alt="Project screenshot preview"
                                                            onError={() =>
                                                                setPreviewFailed(true)
                                                            }
                                                        />

                                                    )}

                                                </div>

                                            )}

                                            {/* UPLOAD BUTTON */}

                                            {selectedFile && (

                                                <button
                                                    type="button"
                                                    className="project-primary-btn project-upload-btn"
                                                    onClick={() =>
                                                        void handleImageUpload()
                                                    }
                                                    disabled={
                                                        uploading ||
                                                        actionLoading
                                                    }
                                                >

                                                    {uploading
                                                        ? <RefreshCw
                                                            size={18}
                                                            className="project-upload-spinner"
                                                        />
                                                        : <Upload size={18} />}

                                                    {uploading
                                                        ? 'UPLOADING...'
                                                        : 'UPLOAD SCREENSHOT'}

                                                </button>

                                            )}

                                            {/* UPLOAD ERROR */}

                                            {uploadError && (

                                                <div
                                                    className="project-alert error"
                                                    role="alert"
                                                >

                                                    <AlertCircle size={18} />

                                                    <span>{uploadError}</span>

                                                </div>

                                            )}

                                            {/* UPLOAD SUCCESS */}

                                            {uploadSuccess && (

                                                <div
                                                    className="project-alert success"
                                                    role="status"
                                                >

                                                    <CheckCircle size={18} />

                                                    <span>{uploadSuccess}</span>

                                                </div>

                                            )}

                                            {/* MANUAL IMAGE URL */}

                                            <div className="project-upload-divider">

                                                <span>
                                                    OR ENTER IMAGE URL
                                                </span>

                                            </div>

                                            <input
                                                type="url"
                                                aria-label="Screenshot URL"
                                                maxLength={1000}
                                                value={form.imageUrl}
                                                placeholder="https://example.com/screenshot.png"
                                                disabled={
                                                    uploading ||
                                                    actionLoading
                                                }
                                                onChange={event =>
                                                    handleImageUrlChange(
                                                        event.target.value
                                                    )
                                                }
                                            />

                                            <small>
                                                Upload an image or enter an
                                                existing image URL.
                                            </small>

                                        </div>

                                    </div>

                                    {/* GITHUB URL */}

                                    <label className="project-form-field">

                                        <span>GITHUB URL</span>

                                        <input
                                            type="url"
                                            maxLength={500}
                                            value={form.githubUrl}
                                            placeholder="https://github.com/..."
                                            onChange={event =>
                                                updateField(
                                                    'githubUrl',
                                                    event.target.value
                                                )
                                            }
                                        />

                                    </label>

                                    {/* LIVE DEMO URL */}

                                    <label className="project-form-field">

                                        <span>LIVE DEMO URL</span>

                                        <input
                                            type="url"
                                            maxLength={500}
                                            value={form.liveUrl}
                                            placeholder="https://example.com"
                                            onChange={event =>
                                                updateField(
                                                    'liveUrl',
                                                    event.target.value
                                                )
                                            }
                                        />

                                    </label>

                                </div>

                                {/* PROJECT OPTIONS */}

                                <div className="project-form-options">

                                    <label>

                                        <input
                                            type="checkbox"
                                            checked={form.visible}
                                            onChange={event =>
                                                updateField(
                                                    'visible',
                                                    event.target.checked
                                                )
                                            }
                                        />

                                        Publicly Visible

                                    </label>

                                    <label>

                                        <input
                                            type="checkbox"
                                            checked={form.featured}
                                            onChange={event =>
                                                updateField(
                                                    'featured',
                                                    event.target.checked
                                                )
                                            }
                                        />

                                        Featured Project

                                    </label>

                                </div>

                            </div>

                            {/* FORM FOOTER */}

                            <div className="project-modal-footer">

                                <button
                                    type="button"
                                    className="project-secondary-btn"
                                    onClick={closeForm}
                                    disabled={
                                        actionLoading || uploading
                                    }
                                >

                                    CANCEL

                                </button>

                                <button
                                    type="submit"
                                    className="project-primary-btn"
                                    disabled={
                                        actionLoading || uploading
                                    }
                                >

                                    <Save size={18} />

                                    {actionLoading
                                        ? 'SAVING...'
                                        : editingProject
                                            ? 'UPDATE PROJECT'
                                            : 'CREATE PROJECT'}

                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

            {/* DELETE CONFIRMATION MODAL */}

            {deleteTarget && (

                <div className="project-modal-overlay">

                    <div
                        className="project-modal project-delete-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="delete-project-title"
                    >

                        <div className="project-modal-header">

                            <h2 id="delete-project-title">

                                &gt; Delete Project

                            </h2>

                            <button
                                disabled={actionLoading}
                                aria-label="Close delete confirmation"
                                onClick={() => {

                                    setDeleteTarget(null);

                                    setError('');
                                }}
                            >

                                <X size={22} />

                            </button>

                        </div>

                        <div className="project-modal-body">

                            {error && (

                                <div
                                    className="project-alert error"
                                    role="alert"
                                >

                                    <AlertCircle size={18} />

                                    <span>{error}</span>

                                </div>

                            )}

                            <Trash2 size={42} />

                            <h3>{deleteTarget.title}</h3>

                            <p>
                                Are you sure you want to
                                delete this project?
                            </p>

                            <p>
                                This action is permanent
                                and cannot be undone.
                            </p>

                        </div>

                        <div className="project-modal-footer">

                            <button
                                className="project-secondary-btn"
                                disabled={actionLoading}
                                onClick={() => {

                                    setDeleteTarget(null);

                                    setError('');
                                }}
                            >

                                CANCEL

                            </button>

                            <button
                                className="project-danger-btn"
                                disabled={actionLoading}
                                onClick={() => void handleDelete()}
                            >

                                <Trash2 size={17} />

                                {actionLoading
                                    ? 'DELETING...'
                                    : 'DELETE PROJECT'}

                            </button>

                        </div>

                    </div>

                </div>

            )}

        </div>
    );
}

export default AdminProjects;