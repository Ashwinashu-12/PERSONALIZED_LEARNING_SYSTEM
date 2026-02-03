/**
 * Dashboard Page
 * AI Learning Platform - Refined Version
 */

import router from '../utils/router.js';
import api from '../utils/api.js';
import state from '../utils/state.js';
import { showToast } from '../components/navigation.js';

export async function renderDashboard() {
    try {
        console.log('📊 Loading dashboard data (fresh fetch)...');

        // Fetch all data in parallel
        const [stats, progress, skills, streak, recommendations] = await Promise.all([
            api.getDashboardStats().catch(err => {
                console.warn('Dashboard stats fetch failed:', err);
                return { total_quiz: 0, total_coding: 0, xp: 0, level: 'Beginner', badges: [] };
            }),
            api.getProgress().catch(err => {
                console.warn('Progress fetch failed:', err);
                return { easy: { completed: 0, total: 10 }, medium: { completed: 0, total: 10 }, hard: { completed: 0, total: 10 } };
            }),
            api.getSkillMastery().catch(err => {
                console.warn('Skill mastery fetch failed:', err);
                return [];
            }),
            api.getStreak().catch(err => {
                console.warn('Streak fetch failed:', err);
                return { current_streak: 0, longest_streak: 0, is_active_today: false };
            }),
            api.getRecommendations().catch(err => {
                console.warn('Recommendations fetch failed:', err);
                return { recommendations: [] };
            })
        ]);

        const masteredCount = skills ? skills.filter(s => (s.mastery || 0) >= 70).length : 0;

        state.setDashboardStats(stats);
        state.setProgress(progress);

        const html = `
            <div class="dashboard">
                <div class="container">
                    <div class="dashboard-header animate-slide-in-up">
                        <h1 class="dashboard-title">Welcome Back! 👋</h1>
                        <p class="dashboard-subtitle">Track your mastery and continue your learning journey</p>
                    </div>

                    <div class="dashboard-grid stagger-children">
                        <div class="stats-card">
                            <div class="stats-icon">
                                <i data-lucide="brain"></i>
                            </div>
                            <div class="stats-value">${stats.total_quiz || 0}</div>
                            <div class="stats-label">Quizzes Completed</div>
                        </div>

                        <div class="stats-card">
                            <div class="stats-icon">
                                <i data-lucide="code-2"></i>
                            </div>
                            <div class="stats-value">${stats.total_coding || 0}</div>
                            <div class="stats-label">Problems Solved</div>
                        </div>

                        <div class="stats-card">
                            <div class="stats-icon">
                                <i data-lucide="award"></i>
                            </div>
                            <div class="stats-value">${masteredCount}</div>
                            <div class="stats-label">Skills Mastered</div>
                        </div>

                        <div class="stats-card ${streak.current_streak > 0 ? 'streak-active' : ''}">
                            <div class="stats-icon">
                                <i data-lucide="flame"></i>
                            </div>
                            <div class="stats-value">${streak.current_streak || 0}</div>
                            <div class="stats-label">Day Streak 🔥</div>
                            ${streak.current_streak >= 3 ? '<div class="streak-badge">Keep it up!</div>' : ''}
                        </div>
                    </div>

                    ${recommendations.recommendations && recommendations.recommendations.length > 0 ? `
                        <div class="dashboard-section animate-slide-in-up">
                            <div class="section-header">
                                <h2 class="section-title">📚 Recommended Practice</h2>
                            </div>
                            <div class="card recommendation-card">
                                <div class="card-body">
                                    <div class="recommendations-container">
                                        ${recommendations.recommendations.slice(0, 2).map(rec => `
                                            <div class="recommendation-item">
                                                <div class="rec-info">
                                                    <div class="rec-header">
                                                        <i data-lucide="target"></i>
                                                        <h4>${rec.skill}</h4>
                                                    </div>
                                                    <p>${rec.reason}</p>
                                                </div>
                                                <div class="rec-actions">
                                                    <button class="btn btn-sm btn-primary" onclick="window.location.hash = 'quiz?difficulty=${rec.quiz_difficulty}'">
                                                        <i data-lucide="brain"></i> Try ${rec.quiz_difficulty} Quiz
                                                    </button>
                                                    ${rec.coding_problems && rec.coding_problems.length > 0 ? `
                                                        <button class="btn btn-sm btn-ghost" onclick="window.location.hash = 'coding/practice/${rec.coding_problems[0].id}'">
                                                            <i data-lucide="code-2"></i> ${rec.coding_problems[0].title}
                                                        </button>
                                                    ` : ''}
                                                </div>
                                            </div>
                                        `).join('')}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ` : ''}

                    <div class="dashboard-section animate-slide-in-up">
                        <div class="section-header">
                            <h2 class="section-title">💪 Your Skills</h2>
                            <button class="btn btn-ghost btn-sm" onclick="window.location.hash = 'skills'">
                                View All <i data-lucide="arrow-right"></i>
                            </button>
                        </div>
                        
                        ${skills && skills.length > 0 ?
                ['Logic', 'Advanced', 'Architecture'].map(category => {
                    const categorySkills = skills.filter(s => s.category === category);
                    if (categorySkills.length === 0) return '';

                    return `
                                    <div class="category-block">
                                        <h3 class="category-subtitle">${category} Core</h3>
                                        <div class="skills-mini-grid">
                                            ${categorySkills.map(skill => {
                        const hasActivity = skill.total_attempts > 0;
                        const mastery = skill.mastery || 0;
                        const proficiencyClass = skill.proficiency ? skill.proficiency.toLowerCase() : 'beginner';

                        return `
                                                    <div class="card skill-mini-card" onclick="window.location.hash = 'skills'">
                                                        <div class="card-body">
                                                            <div class="skill-mini-header">
                                                                <span class="skill-name">${skill.name}</span>
                                                                <span class="badge badge-${hasActivity ? proficiencyClass : 'ghost'}">
                                                                    ${hasActivity ? skill.proficiency : 'Locked'}
                                                                </span>
                                                            </div>
                                                            <div class="skill-mini-progress">
                                                                <div class="progress-container">
                                                                    <div class="progress-bar" style="width: ${mastery}%"></div>
                                                                </div>
                                                                <span class="progress-val">${mastery}%</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                `;
                    }).join('')}
                                        </div>
                                    </div>
                                `;
                }).join('')
                : `
                            <div class="empty-skills-state card">
                                <div class="card-body">
                                    <i data-lucide="map"></i>
                                    <p>Your skill map is currently empty. Complete your first quiz to see your progress!</p>
                                    <button class="btn btn-primary" onclick="window.location.hash = 'quiz'">Start Now</button>
                                </div>
                            </div>
                        `}
                    </div>

                    <div class="dashboard-section animate-slide-in-up">
                        <div class="section-header">
                            <h2 class="section-title">🏆 Recent Achievements</h2>
                        </div>
                        <div class="badges-row overflow-x-auto">
                            ${stats.badges && stats.badges.length > 0 ? stats.badges.map(badge => `
                                <div class="badge-mini-card" title="${badge.desc}">
                                    <div class="badge-mini-icon">
                                        <i data-lucide="${badge.icon}"></i>
                                    </div>
                                    <span class="badge-mini-name">${badge.name}</span>
                                </div>
                            `).join('') : '<p class="empty-text">No badges yet. Start learning to earn them!</p>'}
                        </div>
                    </div>

                    <div class="dashboard-section animate-slide-in-up">
                        <div class="section-header">
                            <h2 class="section-title">📊 Mastery Progress</h2>
                        </div>
                        <div class="grid grid-cols-3 gap-6">
                            ${['easy', 'medium', 'hard'].map(level => {
                    const levelProgress = progress[level] || { completed: 0, total: 10 };
                    const percent = Math.round((levelProgress.completed / levelProgress.total) * 100) || 0;
                    return `
                                    <div class="card progress-stat-card">
                                        <div class="card-header">
                                            <span class="badge badge-${level}">${level.charAt(0).toUpperCase() + level.slice(1)}</span>
                                            <h3 class="card-title">${percent}% Mastered</h3>
                                        </div>
                                        <div class="card-body">
                                            <div class="progress-container">
                                                <div class="progress-bar" style="width: ${percent}%"></div>
                                            </div>
                                            <p class="progress-label">${levelProgress.completed} / ${levelProgress.total} completed</p>
                                        </div>
                                    </div>
                                `;
                }).join('')}
                        </div>
                    </div>

                    <div class="dashboard-section animate-slide-in-up">
                        <div class="section-header">
                            <h2 class="section-title">⚡ Quick Actions</h2>
                        </div>
                        <div class="grid grid-cols-2 gap-6">
                            <div class="card action-card hover-lift" onclick="window.location.hash = 'quiz'">
                                <div class="card-body">
                                    <div class="action-icon quiz-theme">
                                        <i data-lucide="brain"></i>
                                    </div>
                                    <div class="action-text">
                                        <h3>Adaptive Quiz</h3>
                                        <p>Test your knowledge with AI questions</p>
                                    </div>
                                </div>
                            </div>
                            <div class="card action-card hover-lift" onclick="window.location.hash = 'coding'">
                                <div class="card-body">
                                    <div class="action-icon code-theme">
                                        <i data-lucide="code-2"></i>
                                    </div>
                                    <div class="action-text">
                                        <h3>Code Practice</h3>
                                        <p>Solve real-world programming tasks</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        router.render(html);
        if (window.lucide) window.lucide.createIcons();
    } catch (error) {
        console.error('Dashboard error:', error);
        showToast('Failed to load dashboard', 'error');
        router.render(`
            <div class="container section">
                <div class="card error-card">
                    <div class="card-body">
                        <i data-lucide="alert-circle"></i>
                        <h2>Oops! Something went wrong</h2>
                        <p>We encountered an error while loading your dashboard.</p>
                        <button class="btn btn-primary" onclick="window.location.reload()">Retry</button>
                    </div>
                </div>
            </div>
        `);
        if (window.lucide) window.lucide.createIcons();
    }
}

export default renderDashboard;
