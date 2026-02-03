/**
 * Router
 * AI Learning Platform
 * 
 * Client-side routing and navigation
 */

import state from './state.js';

class Router {
    constructor() {
        this.routes = new Map();
        this.currentRoute = null;
        this.contentElement = null;

        // Initialize on DOM load
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.init());
        } else {
            this.init();
        }
    }

    /**
     * Initialize router
     */
    init() {
        this.contentElement = document.getElementById('app-content');

        // Handle browser back/forward
        window.addEventListener('popstate', () => {
            this.handleRoute(window.location.hash);
        });

        // Handle initial route
        this.handleRoute(window.location.hash || '#home');
    }

    /**
     * Register a route
     */
    register(path, handler) {
        this.routes.set(path, handler);
    }

    /**
     * Navigate to a route
     */
    navigate(path, addToHistory = true) {
        if (addToHistory) {
            window.location.hash = path;
        }
        this.handleRoute(path);
    }

    /**
     * Handle route change
     */
    async handleRoute(hash) {
        // Remove # from hash
        const path = hash.replace('#', '');

        // Find matching route
        let handler = this.routes.get(path);

        // Check for dynamic routes (e.g., /coding/practice/:id)
        if (!handler) {
            for (const [route, routeHandler] of this.routes) {
                const regex = this.pathToRegex(route);
                const match = path.match(regex);
                if (match) {
                    handler = routeHandler;
                    // Extract params
                    const params = this.extractParams(route, path);
                    handler.params = params;
                    break;
                }
            }
        }

        // Default to home if no match
        if (!handler) {
            handler = this.routes.get('home');
        }

        // Update current route
        this.currentRoute = path;
        state.setCurrentPage(path.split('/')[0] || 'home');

        // Update active nav link
        this.updateActiveNav(path);

        // Render the page
        if (handler && this.contentElement) {
            // Add page transition
            this.contentElement.classList.add('page-exit');

            setTimeout(async () => {
                try {
                    state.setLoading(true);
                    await handler(handler.params || {});
                } catch (error) {
                    console.error('Route handler error:', error);
                    this.showError(error);
                } finally {
                    state.setLoading(false);
                    this.contentElement.classList.remove('page-exit');
                    this.contentElement.classList.add('page-enter');

                    setTimeout(() => {
                        this.contentElement.classList.remove('page-enter');
                    }, 400);
                }
            }, 300);
        }
    }

    /**
     * Convert path to regex for dynamic routes
     */
    pathToRegex(path) {
        const pattern = path.replace(/:\w+/g, '([^/]+)');
        return new RegExp(`^${pattern}$`);
    }

    /**
     * Extract params from dynamic route
     */
    extractParams(route, path) {
        const routeParts = route.split('/');
        const pathParts = path.split('/');
        const params = {};

        routeParts.forEach((part, index) => {
            if (part.startsWith(':')) {
                const paramName = part.slice(1);
                params[paramName] = pathParts[index];
            }
        });

        return params;
    }

    /**
     * Update active navigation link
     */
    updateActiveNav(path) {
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            const linkPath = link.getAttribute('data-page');
            if (path.startsWith(linkPath)) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });
    }

    /**
     * Show error page
     */
    showError(error) {
        if (this.contentElement) {
            this.contentElement.innerHTML = `
                <div class="container section">
                    <div class="card" style="max-width: 600px; margin: 0 auto; text-align: center;">
                        <div class="card-body">
                            <i data-lucide="alert-circle" style="width: 64px; height: 64px; color: var(--color-error-500); margin: 0 auto var(--space-4);"></i>
                            <h2>Oops! Something went wrong</h2>
                            <p>${error.message || 'An unexpected error occurred'}</p>
                            <button class="btn btn-primary" onclick="window.location.hash = 'home'">
                                <i data-lucide="home"></i>
                                Go Home
                            </button>
                        </div>
                    </div>
                </div>
            `;

            // Re-initialize Lucide icons
            if (window.lucide) {
                window.lucide.createIcons();
            }
        }
    }

    /**
     * Render content
     */
    render(html) {
        if (this.contentElement) {
            this.contentElement.innerHTML = html;

            // Re-initialize Lucide icons
            if (window.lucide) {
                window.lucide.createIcons();
            }

            // Scroll to top
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }
}

// Create singleton instance
const router = new Router();

export default router;
