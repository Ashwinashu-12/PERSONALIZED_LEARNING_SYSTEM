/**
 * Home Page
 * AI Learning Platform
 */

import router from '../utils/router.js';

export function renderHome() {
    const html = `
        <div class="hero animate-fade-in">
            <div class="hero-content">
                <div class="badge badge-primary animate-slide-in-up" style="margin-bottom: var(--space-4); display: inline-flex;">
                    <i data-lucide="sparkles" style="width: 14px; height: 14px; margin-right: 4px;"></i>
                    AI-Powered Mastery
                </div>
                <h1 class="hero-title animate-slide-in-up">
                    Master Any Skill with
                    <span class="text-gradient">Intelligent Learning</span>
                </h1>
                <p class="hero-subtitle animate-slide-in-up" style="animation-delay: 0.1s;">
                    Experience a personalized learning journey that adapts to your pace. 
                    Real-time feedback, deep insights, and AI-driven growth tracking.
                </p>
                <div class="hero-actions animate-slide-in-up" style="animation-delay: 0.2s;">
                    <button class="btn btn-primary btn-lg hover-lift shadow-glow" onclick="window.location.hash = 'dashboard'">
                        <i data-lucide="layout-dashboard"></i>
                        Open Dashboard
                    </button>
                    <button class="btn btn-ghost btn-lg" onclick="window.location.hash = 'skills'">
                        <i data-lucide="map"></i>
                        Explore Skills
                    </button>
                </div>
                
                <div class="hero-stats stagger-children" style="margin-top: var(--space-16);">
                    <div class="hero-stat card glass-card">
                        <div class="hero-stat-value">Adaptive</div>
                        <div class="hero-stat-label">Learning Engine</div>
                    </div>
                    <div class="hero-stat card glass-card">
                        <div class="hero-stat-value">Visual</div>
                        <div class="hero-stat-label">Progress Tracking</div>
                    </div>
                    <div class="hero-stat card glass-card">
                        <div class="hero-stat-value">AI</div>
                        <div class="hero-stat-label">Hints & Insights</div>
                    </div>
                </div>
            </div>
        </div>

        <section class="section" style="background: var(--color-background);">
            <div class="container">
                <div class="text-center" style="margin-bottom: var(--space-12);">
                    <h2 class="animate-slide-in-up">Why Choose AdaptiveLearn?</h2>
                    <p class="animate-slide-in-up" style="animation-delay: 0.1s; color: var(--color-text-secondary); max-width: 600px; margin: 0 auto;">
                        We combine cognitive science with modern AI to optimize your learning path
                    </p>
                </div>

                <div class="grid grid-cols-3 gap-8 stagger-children">
                    <div class="card hover-lift glass-card">
                        <div class="stats-icon quiz-theme">
                            <i data-lucide="brain-circuit"></i>
                        </div>
                        <h3>Dynamic Quizzes</h3>
                        <p>Questions that adapt in real-time to your proficiency, ensuring you're always challenged but never overwhelmed.</p>
                    </div>

                    <div class="card hover-lift glass-card">
                        <div class="stats-icon code-theme">
                            <i data-lucide="code-2"></i>
                        </div>
                        <h3>Smart Coding</h3>
                        <p>Practice with a professional-grade editor and get AI-powered hints that guide you towards the solution.</p>
                    </div>

                    <div class="card hover-lift glass-card">
                        <div class="stats-icon warning-theme" style="background: rgba(245, 158, 11, 0.1); color: var(--color-warning-500);">
                            <i data-lucide="trending-up"></i>
                        </div>
                        <h3>Skill Heatmaps</h3>
                        <p>Visualize your mastery across different categories with detailed heatmaps and progress visualizations.</p>
                    </div>
                </div>
            </div>
        </section>

        <section class="section" style="background: var(--gradient-surface); border-top: 1px solid var(--glass-border);">
            <div class="container">
                <div class="text-center" style="margin-bottom: var(--space-12);">
                    <h2 class="animate-slide-in-up">Ready to level up?</h2>
                    <p class="animate-slide-in-up" style="animation-delay: 0.1s; color: var(--color-text-secondary);">
                        Start your journey today with one of our specialized tracks
                    </p>
                </div>

                <div class="difficulty-grid stagger-children">
                    <div class="difficulty-card easy" onclick="window.location.hash = 'quiz'">
                        <div class="difficulty-icon quiz-theme">
                            <i data-lucide="brain"></i>
                        </div>
                        <h3 class="difficulty-title">Theory Mastery</h3>
                        <p class="difficulty-description">Test your fundamentals with adaptive conceptual quizzes.</p>
                        <button class="btn btn-primary w-full">Start Quiz</button>
                    </div>

                    <div class="difficulty-card medium" onclick="window.location.hash = 'coding'">
                        <div class="difficulty-icon code-theme">
                            <i data-lucide="terminal"></i>
                        </div>
                        <h3 class="difficulty-title">Project Practice</h3>
                        <p class="difficulty-description">Apply your knowledge to real-world coding challenges.</p>
                        <button class="btn btn-success w-full">Code Now</button>
                    </div>

                    <div class="difficulty-card hard" onclick="window.location.hash = 'skills'">
                        <div class="difficulty-icon" style="background: rgba(124, 58, 237, 0.1); color: var(--color-primary-400);">
                            <i data-lucide="map"></i>
                        </div>
                        <h3 class="difficulty-title">Skill Paths</h3>
                        <p class="difficulty-description">Follow curated paths to achieve expert-level mastery.</p>
                        <button class="btn btn-secondary w-full">View Paths</button>
                    </div>
                </div>
            </div>
        </section>
    `;

    router.render(html);
}

export default renderHome;
