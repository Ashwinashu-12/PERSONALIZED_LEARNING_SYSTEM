/**
 * Skill Detail Page
 * AI Learning Platform
 * 
 * Shows detailed view of a specific skill with related questions and practice options
 */

import router from '../utils/router.js';
import api from '../utils/api.js';
import state from '../utils/state.js';
import { showToast } from '../components/navigation.js';

export async function renderSkillDetail(params) {
    const skillName = decodeURIComponent(params.name);

    try {
        console.log(`📖 Loading skill detail for: ${skillName}`);

        // Fetch skill data
        const skills = await api.getSkillMastery();
        const skill = skills.find(s => s.name === skillName);

        if (!skill) {
            showToast(`Skill "${skillName}" not found`, 'error');
            router.navigate('skills');
            return;
        }

        // Fetch quiz questions and coding problems
        const [quizQuestions, codingProblems] = await Promise.all([
            loadQuizQuestions().catch(() => ({ easy: [], medium: [], hard: [] })),
            api.getCodingProblems().catch(() => [])
        ]);

        // Filter questions related to this skill
        const relatedQuizzes = filterQuestionsBySkill(quizQuestions, skillName);
        const relatedProblems = codingProblems.filter(p =>
            p.skills && p.skills.includes(skillName)
        );

        const html = `
            <div class="skill-detail-page">
                <div class="container">
                    <!-- Back Button -->
                    <button class="btn btn-ghost btn-sm" onclick="window.location.hash = 'skills'" style="margin-bottom: 2rem;">
                        <i data-lucide="arrow-left"></i> Back to Skills
                    </button>
                    
                    <!-- Skill Header -->
                    <div class="skill-detail-header animate-slide-in-up">
                        <div class="skill-header-content">
                            <div class="skill-icon-large" style="background: ${getProficiencyColor(skill.proficiency)}15; color: ${getProficiencyColor(skill.proficiency)}">
                                <i data-lucide="${getSkillIcon(skillName)}"></i>
                            </div>
                            <div class="skill-header-info">
                                <h1>${skill.name}</h1>
                                <p class="skill-description">${skill.description}</p>
                                <div class="skill-meta">
                                    <span class="badge badge-${skill.proficiency.toLowerCase()}">${skill.proficiency}</span>
                                    <span class="skill-stat"><i data-lucide="target"></i> ${skill.mastery}% Mastery</span>
                                    <span class="skill-stat"><i data-lucide="zap"></i> ${skill.xp} XP</span>
                                    <span class="skill-stat"><i data-lucide="activity"></i> ${skill.total_attempts} Attempts</span>
                                </div>
                            </div>
                        </div>
                        
                        <!-- Progress Bar -->
                        <div class="skill-progress-section">
                            <div class="progress-header">
                                <span>Overall Progress</span>
                                <span class="progress-percentage">${skill.mastery}%</span>
                            </div>
                            <div class="progress-container progress-lg">
                                <div class="progress-bar" style="width: ${skill.mastery}%; background: ${getProficiencyColor(skill.proficiency)}"></div>
                            </div>
                            ${skill.is_weak ? `
                                <div class="weak-skill-warning">
                                    <i data-lucide="alert-triangle"></i>
                                    <span>This skill needs improvement. Practice recommended!</span>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                    
                    <!-- Quick Actions -->
                    <div class="quick-actions-section animate-slide-in-up">
                        <h2>Practice This Skill</h2>
                        <div class="grid grid-cols-3 gap-4">
                            <div class="card action-card hover-lift" onclick="startSkillQuiz('${skillName}', 'easy')">
                                <div class="card-body">
                                    <div class="action-icon quiz-theme">
                                        <i data-lucide="brain"></i>
                                    </div>
                                    <h3>Easy Quiz</h3>
                                    <p>${relatedQuizzes.easy.length} questions</p>
                                </div>
                            </div>
                            <div class="card action-card hover-lift" onclick="startSkillQuiz('${skillName}', 'medium')">
                                <div class="card-body">
                                    <div class="action-icon quiz-theme">
                                        <i data-lucide="brain"></i>
                                    </div>
                                    <h3>Medium Quiz</h3>
                                    <p>${relatedQuizzes.medium.length} questions</p>
                                </div>
                            </div>
                            <div class="card action-card hover-lift" onclick="startSkillQuiz('${skillName}', 'hard')">
                                <div class="card-body">
                                    <div class="action-icon quiz-theme">
                                        <i data-lucide="brain"></i>
                                    </div>
                                    <h3>Hard Quiz</h3>
                                    <p>${relatedQuizzes.hard.length} questions</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Related Coding Problems -->
                    ${relatedProblems.length > 0 ? `
                        <div class="related-problems-section animate-slide-in-up">
                            <h2>Coding Challenges</h2>
                            <div class="grid grid-cols-2 gap-6">
                                ${relatedProblems.slice(0, 6).map(problem => `
                                    <div class="card problem-card hover-lift" onclick="window.location.hash = 'coding/practice/${problem.id}'">
                                        <div class="card-body">
                                            <div class="problem-header">
                                                <h3>${problem.title}</h3>
                                                <span class="badge badge-${problem.difficulty.toLowerCase()}">${problem.difficulty}</span>
                                            </div>
                                            <p class="problem-desc">${problem.description.substring(0, 100)}...</p>
                                            <div class="problem-footer">
                                                <span class="problem-skills">
                                                    ${problem.skills.slice(0, 2).map(s => `<span class="skill-tag">${s}</span>`).join('')}
                                                </span>
                                                <button class="btn btn-sm btn-primary">
                                                    Solve <i data-lucide="arrow-right"></i>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    ` : `
                        <div class="empty-state animate-slide-in-up">
                            <i data-lucide="code-2"></i>
                            <p>No coding problems available for this skill yet.</p>
                        </div>
                    `}
                    
                    <!-- Performance History -->
                    ${skill.last_performance && skill.last_performance.length > 0 ? `
                        <div class="performance-history-section animate-slide-in-up">
                            <h2>Recent Performance</h2>
                            <div class="card">
                                <div class="card-body">
                                    <div class="performance-dots-large">
                                        ${skill.last_performance.map((p, idx) => `
                                            <div class="performance-dot-item">
                                                <div class="dot-large ${p === 1 ? 'dot-correct' : 'dot-wrong'}">
                                                    <i data-lucide="${p === 1 ? 'check' : 'x'}"></i>
                                                </div>
                                                <span class="dot-label">Attempt ${idx + 1}</span>
                                            </div>
                                        `).join('')}
                                    </div>
                                    <div class="performance-stats">
                                        <div class="stat-item">
                                            <span class="stat-label">Accuracy</span>
                                            <span class="stat-value">${skill.accuracy}%</span>
                                        </div>
                                        <div class="stat-item">
                                            <span class="stat-label">Total Attempts</span>
                                            <span class="stat-value">${skill.total_attempts}</span>
                                        </div>
                                        <div class="stat-item">
                                            <span class="stat-label">Correct</span>
                                            <span class="stat-value">${skill.correct_attempts}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;

        router.render(html);
        if (window.lucide) window.lucide.createIcons();

        // Store current skill in state
        state.updateNested('currentSkill', skill);

    } catch (error) {
        console.error('Skill detail error:', error);
        showToast('Failed to load skill details', 'error');
        router.navigate('skills');
    }
}

// Helper: Load quiz questions from JSON
async function loadQuizQuestions() {
    const response = await fetch('/dataset/quiz_questions.json');
    return await response.json();
}

// Helper: Filter quiz questions by skill
function filterQuestionsBySkill(allQuestions, skillName) {
    const filtered = { easy: [], medium: [], hard: [] };

    for (const [difficulty, questions] of Object.entries(allQuestions)) {
        filtered[difficulty] = questions.filter(q =>
            q.skills && q.skills.includes(skillName)
        );
    }

    return filtered;
}

// Helper: Start skill-specific quiz
window.startSkillQuiz = async (skillName, difficulty) => {
    try {
        // Fetch questions for this difficulty
        const questions = await api.getQuizQuestions(difficulty);

        // Filter by skill
        const skillQuestions = questions.filter(q =>
            q.topic === skillName || (q.skills && q.skills.includes(skillName))
        );

        if (skillQuestions.length === 0) {
            showToast(`No ${difficulty} questions available for ${skillName}`, 'warning');
            return;
        }

        // Set quiz state
        state.setQuizDifficulty(difficulty);
        state.setQuizQuestions(skillQuestions);
        state.updateNested('quiz.skillFocus', skillName);

        // Navigate to quiz attempt
        router.navigate('quiz/attempt');

    } catch (error) {
        console.error('Failed to start skill quiz:', error);
        showToast('Failed to load quiz questions', 'error');
    }
};

// Helper functions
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

export default renderSkillDetail;
