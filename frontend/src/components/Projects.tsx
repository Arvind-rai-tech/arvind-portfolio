import './Projects.css';
import {
    useState,
    useEffect,
    useCallback,
} from 'react';

import {
    Code2,
    GitBranch,
    ExternalLink,
    Star,
    FolderOpen,
    RefreshCw,
    AlertCircle,
    ArrowUpRight,
    ImageOff,
} from 'lucide-react';

import {
    getVisibleProjects,
} from '../admin/services/projectService';

import type {
    Project,
} from '../admin/services/projectService';

// ========================================
// API CONFIGURATION
// ========================================

const API_BASE_URL = (
    import.meta.env.VITE_API_BASE_URL ||
    'http://localhost:8080'
).replace(/\/+$/, '');

// ========================================
// SAFE URL HELPERS
// ========================================

function getSafeUrl(
    value: string | null
): string | undefined {

    if (!value?.trim()) {
        return undefined;
    }

    try {

        const url = new URL(value.trim());

        if (
            url.protocol === 'http:' ||
            url.protocol === 'https:'
        ) {
            return url.href;
        }

        return undefined;

    } catch {

        return undefined;
    }
}

function getImageUrl(
    value: string | null
): string | undefined {

    if (!value?.trim()) {
        return undefined;
    }

    if (value.startsWith('/uploads/')) {

        return getSafeUrl(
            `${API_BASE_URL}${value}`
        );
    }

    return getSafeUrl(value);
}

// ========================================
// PROJECT SCREENSHOT COMPONENT
// ========================================

function ProjectScreenshot({
    imageUrl,
    title,
}: {
    imageUrl: string | null;
    title: string;
}) {

    const [imageFailed, setImageFailed] =
        useState(false);

    const source = getImageUrl(imageUrl);

    useEffect(() => {

        setImageFailed(false);

    }, [source]);

    if (!source || imageFailed) {

        return (

            <div className="public-project-placeholder">

                <Code2 size={55} />

                <span>PROJECT PREVIEW</span>

                <div className="public-project-placeholder-info">

                    <ImageOff size={15} />

                    Screenshot unavailable

                </div>

            </div>
        );
    }

    return (

        <img
            className="public-project-screenshot"
            src={source}
            alt={`${title} application screenshot`}
            loading="lazy"
            decoding="async"
            onError={() => setImageFailed(true)}
        />
    );
}

// ========================================
// INDIVIDUAL PROJECT CARD
// ========================================

function ProjectCard({
    project,
}: {
    project: Project;
}) {

    const [expanded, setExpanded] =
        useState(false);

    const technologies = project.technologies
        .split(',')
        .map(technology => technology.trim())
        .filter(Boolean);

    const githubUrl =
        getSafeUrl(project.githubUrl);

    const liveUrl =
        getSafeUrl(project.liveUrl);

    const fullDescription =
        project.description?.trim();

    const hasFullDescription =
        Boolean(
            fullDescription &&
            fullDescription !== project.shortDescription.trim()
        );

    return (

        <article className="public-project-card">

            {/* PROJECT SCREENSHOT */}

            <div className="public-project-image">

                <ProjectScreenshot
                    imageUrl={project.imageUrl}
                    title={project.title}
                />

                <div className="public-project-image-overlay" />

                {project.featured && (

                    <span className="public-project-featured">

                        <Star size={14} />

                        Featured Project

                    </span>

                )}

            </div>

            {/* PROJECT INFORMATION */}

            <div className="public-project-content">

                <div className="public-project-meta">

                    {project.category && (

                        <span className="public-project-category">

                            {project.category}

                        </span>

                    )}

                    <Code2 size={20} />

                </div>

                <h3 className="public-project-title">

                    {project.title}

                </h3>

                <p className="public-project-description">

                    {project.shortDescription}

                </p>

                {/* TECHNOLOGY STACK */}

                <div className="public-project-technologies">

                    {technologies.map(
                        (technology, index) => (

                            <span
                                className="public-project-tech"
                                key={`${technology}-${index}`}
                            >

                                {technology}

                            </span>

                        )
                    )}

                </div>

                {/* EXPANDABLE PROJECT DESCRIPTION */}

                {hasFullDescription && (

                    <div className="public-project-details">

                        <button
                            type="button"
                            className="public-project-details-btn"
                            onClick={() =>
                                setExpanded(previous => !previous)
                            }
                            aria-expanded={expanded}
                            aria-controls={`project-details-${project.id}`}
                        >

                            {expanded
                                ? 'Show Less'
                                : 'Read More'}

                            <ArrowUpRight size={15} />

                        </button>

                        <div
                            id={`project-details-${project.id}`}
                            hidden={!expanded}
                        >

                            <p className="public-project-full-description">

                                {fullDescription}

                            </p>

                        </div>

                    </div>

                )}

                {/* PROJECT LINKS */}

                {(githubUrl || liveUrl) && (

                    <div className="public-project-actions">

                        {githubUrl && (

                            <a
                                className="public-project-source-btn"
                                href={githubUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                            >

                                <GitBranch size={18} />

                                Source Code

                            </a>

                        )}

                        {liveUrl && (

                            <a
                                className="public-project-live-btn"
                                href={liveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                            >

                                <ExternalLink size={18} />

                                Live Demo

                            </a>

                        )}

                    </div>

                )}

            </div>

        </article>
    );
}

// ========================================
// MAIN PROJECTS COMPONENT
// ========================================

function Projects() {

    const [projects, setProjects] =
        useState<Project[]>([]);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState('');

    const [refreshKey, setRefreshKey] =
        useState(0);

    // ========================================
    // FETCH PUBLIC PROJECTS
    // ========================================

    const loadProjects = useCallback(async () => {

        const data = await getVisibleProjects();

        return data

            .filter(project => project.visible)

            .sort((first, second) =>

                first.displayOrder -
                second.displayOrder ||

                second.id - first.id
            );

    }, []);

    useEffect(() => {

        let cancelled = false;

        async function fetchProjects() {

            setLoading(true);

            setError('');

            try {

                const data = await loadProjects();

                if (!cancelled) {

                    setProjects(data);
                }

            } catch {

                if (!cancelled) {

                    setProjects([]);

                    setError(
                        'Unable to load projects right now. Please try again.'
                    );
                }

            } finally {

                if (!cancelled) {

                    setLoading(false);
                }
            }
        }

        void fetchProjects();

        return () => {

            cancelled = true;
        };

    }, [loadProjects, refreshKey]);

    // ========================================
    // RETRY REQUEST
    // ========================================

    function handleRetry() {

        setRefreshKey(previous => previous + 1);
    }

    // ========================================
    // PUBLIC PROJECTS UI
    // ========================================

    return (

        <section
            id="projects"
            className="public-projects-section"
        >

            <div className="public-projects-container">

                {/* SECTION HEADING */}

                <div className="public-projects-heading">

                    <span className="public-projects-eyebrow">

                        <Code2 size={17} />

                        MY WORK

                    </span>

                    <h2>

                        Featured <span>Projects</span>

                    </h2>

                    <p>

                        Explore my projects, practical
                        implementations and software
                        development experience.

                    </p>

                </div>

                {/* LOADING STATE */}

                {loading ? (

                    <div
                        className="public-projects-grid"
                        role="status"
                        aria-label="Loading projects"
                    >

                        {[1, 2].map(item => (

                            <div
                                className="public-project-skeleton"
                                key={item}
                                aria-hidden="true"
                            >

                                <div className="skeleton-project-image" />

                                <div className="skeleton-project-content">

                                    <div className="skeleton-project-title" />

                                    <div className="skeleton-project-line" />

                                    <div className="skeleton-project-line short" />

                                    <div className="skeleton-project-tags">

                                        <span />

                                        <span />

                                        <span />

                                    </div>

                                </div>

                            </div>

                        ))}

                    </div>

                ) : error ? (

                    /* ERROR STATE */

                    <div
                        className="public-projects-state error"
                        role="alert"
                    >

                        <AlertCircle size={45} />

                        <h3>Unable to Load Projects</h3>

                        <p>{error}</p>

                        <button
                            type="button"
                            className="public-project-retry-btn"
                            onClick={handleRetry}
                        >

                            <RefreshCw size={17} />

                            Try Again

                        </button>

                    </div>

                ) : projects.length === 0 ? (

                    /* EMPTY STATE */

                    <div className="public-projects-state">

                        <FolderOpen size={50} />

                        <h3>New Projects Coming Soon</h3>

                        <p>

                            More projects will be
                            available here soon.

                        </p>

                    </div>

                ) : (

                    /* DYNAMIC PROJECT CARDS */

                    <div className="public-projects-grid">

                        {projects.map(project => (

                            <ProjectCard
                                key={project.id}
                                project={project}
                            />

                        ))}

                    </div>

                )}

                {/* GITHUB PROFILE LINK */}

                <div className="public-projects-footer">

                    <a
                        href="https://github.com/Arvind-rai-tech"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="public-projects-github-btn"
                    >

                        <GitBranch size={19} />

                        Explore More on GitHub

                        <ArrowUpRight size={17} />

                    </a>

                </div>

            </div>

        </section>
    );
}

export default Projects;
