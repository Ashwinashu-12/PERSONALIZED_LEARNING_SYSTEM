/**
 * Skills Page
 * AI Learning Platform - Refined Version
 */

import router from '../utils/router.js';
import api from '../utils/api.js';
import { showToast } from '../components/navigation.js';

export async function renderSkills() {
    try {
        console.log('🔍 Fetching skills data from API...');

        const skills = await api.getSkillMastery().catch(err => {
            console.error('❌ API call failed:', err);
            throw new Error(`Failed to connect to backend: ${err.message}`);
        });

        console.log('✅ Skills data received:', skills);

        if (!skills || !Array.isArray(skills)) {
            throw new Error('Invalid data format received from API');
        }

        if (skills.length === 0) {
            return router.render(`
                <div class="skills-page">
                    <div class="container">
                        <div class="section-header animate-slide-in-up">
                            <h1 class="section-title">Skill Mastery Paths</h1>
                            <p class="section-subtitle">No skills found. Please complete some activities to initialize your profile.</p>
                            <button class="btn btn-primary" onclick="window.location.hash = 'quiz'">Start a Quiz</button>
                        </div>
                    </div>
                </div>
            `);
        }

        // Group skills by category
        const categories = {};
        skills.forEach(skill => {
            if (!categories[skill.category]) {
                categories[skill.category] = [];
            }
            categories[skill.category].push(skill);
        });

        const html = `
            <div class="skills-page">
                <div class="container">
                    <div class="section-header animate-slide-in-up">
                        <h1 class="section-title">Skill Mastery Paths</h1>
                        <p class="section-subtitle">Track your progress across core competencies and unlock advanced challenges.</p>
                    </div>

                    <div class="skills-grid stagger-children">
                        ${Object.entries(categories).map(([category, categorySkills]) => `
                            <div class="skill-category-section">
                                <h2 class="category-title">${category}</h2>
                                <div class="grid grid-cols-2 gap-6">
                                    ${categorySkills.map(skill => {
            const hasActivity = skill.total_attempts > 0;
            const mastery = skill.mastery || 0;
            return `
                                            <div class="card skill-card ${skill.unlocked ? '' : 'skill-locked'} ${skill.is_weak ? 'skill-weak' : ''}" onclick="window.location.hash = 'skills/detail/${encodeURIComponent(skill.name)}'" style="cursor: pointer;">
                                                <div class="card-body">
                                                    <div class="skill-header">
                                                        <div class="skill-icon-wrap" style="background: ${getProficiencyColor(skill.proficiency)}15; color: ${getProficiencyColor(skill.proficiency)}">
                                                            <i data-lucide="${getSkillIcon(skill.name)}"></i>
                                                        </div>
                                                        <div class="skill-info">
                                                            <h3>${skill.name}</h3>
                                                            <span class="status-badge" style="background: ${getProficiencyColor(skill.proficiency)}25; color: ${getProficiencyColor(skill.proficiency)}">
                                                                ${hasActivity ? skill.proficiency : 'Not Started'}
                                                            </span>
                                                        </div>
                                                        ${!skill.unlocked ? `<div class="lock-icon" title="${skill.lock_message}"><i data-lucide="lock"></i></div>` : ''}
                                                    </div>
                                                    
                                                    <p class="skill-desc">${skill.description}</p>
                                                    
                                                    <div class="mastery-section">
                                                        <div class="mastery-header">
                                                            <span>Mastery: ${mastery}%</span>
                                                            <span>${skill.xp || 0} XP</span>
                                                        </div>
                                                        <div class="progress-container">
                                                            <div class="progress-bar" style="width: ${mastery}%; background: ${getProficiencyColor(skill.proficiency)}"></div>
                                                        </div>
                                                    </div>

                                                    ${!skill.unlocked ? `
                                                        <div class="lock-overlay">
                                                            <div class="lock-message">
                                                                <i data-lucide="lock"></i>
                                                                <p>${skill.lock_message}</p>
                                                            </div>
                                                        </div>
                                                    ` : ''}

                                                    ${skill.is_weak ? `
                                                        <div class="weak-skill-alert">
                                                            <i data-lucide="alert-triangle"></i>
                                                            <span>Improvement Needed</span>
                                                        </div>
                                                    ` : ''}
                                                    
                                                    <div class="history-dots">
                                                        ${skill.last_performance && skill.last_performance.length > 0 ?
                    skill.last_performance.map(p => `
                                                                <span class="dot ${p === 1 ? 'dot-correct' : 'dot-wrong'}" title="${p === 1 ? 'Correct' : 'Incorrect'}"></span>
                                                            `).join('') : ''}
                                                        ${Array(Math.max(0, 5 - (skill.last_performance ? skill.last_performance.length : 0))).fill('<span class="dot dot-empty"></span>').join('')}
                                                    </div>
                                                </div>
                                            </div>
                                        `;
        }).join('')}
                                </div>
                            </div>
                        `).join('')}
                    </div>

                    <div class="skills-heatmap-section animate-slide-in-up">
                        <div class="card">
                            <div class="card-header">
                                <h2 class="card-title">Skill Heatmap</h2>
                            </div>
                            <div class="card-body">
                                <p class="card-subtitle">Visual representation of your skill levels based on mastery percentage.</p>
                                <div class="heatmap-container">
                                    ${skills.map(skill => `
                                        <div class="heatmap-item" style="background-color: ${getHeatmapColor(skill.mastery)}" title="${skill.name}: ${skill.mastery}%">
                                            <span class="heatmap-label">${skill.name}</span>
                                            <span class="heatmap-value">${skill.mastery}%</span>
                                        </div>
                                    `).join('')}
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
        console.error('Skills page error:', error);
        showToast('Failed to load skills: ' + error.message, 'error');
        router.render(`
            <div class="container section">
                <div class="card error-card">
                    <div class="card-body">
                        <i data-lucide="server-off" class="error-icon"></i>
                        <h2>Connection Error</h2>
                        <p>We couldn't reach the learning engine. Please ensure the backend server is running.</p>
                        <div class="error-details">${error.message}</div>
                        <button class="btn btn-primary" onclick="window.location.reload()">
                            <i data-lucide="refresh-cw"></i> Retry Connection
                        </button>
                    </div>
                </div>
            </div>
        `);
        if (window.lucide) window.lucide.createIcons();
    }
}

function getSkillIcon(name) {
    const icons = {
        'Loops': 'rotate-cw',
        'Recursion': 'repeat',
        'Conditionals': 'split',
        'Data Structures': 'layers',
        'Time Complexity': 'timer',
        'OOP': 'box',
        'Memory Management': 'database',
        'Debugging': 'bug'
    };
    return icons[name] || 'code-2';
}

function getProficiencyColor(proficiency) {
    switch (proficiency) {
        case 'Advanced': return 'var(--color-success-500)';
        case 'Intermediate': return 'var(--color-warning-500)';
        default: return 'var(--color-primary-500)';
    }
}

function getHeatmapColor(mastery) {
    if (mastery >= 80) return 'var(--color-success-600)';
    if (mastery >= 60) return 'var(--color-success-400)';
    if (mastery >= 40) return 'var(--color-warning-400)';
    if (mastery >= 20) return 'var(--color-error-400)';
    return 'var(--color-error-600)';
}

export default renderSkills;
