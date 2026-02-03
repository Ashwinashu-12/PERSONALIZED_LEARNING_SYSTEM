/**
 * Coding Pages
 * AI Learning Platform
 */

import router from '../utils/router.js';
import api from '../utils/api.js';
import state from '../utils/state.js';
import { showToast } from '../components/navigation.js';

// Coding Difficulty Selection
export async function renderCodingDifficulty() {
    const html = `
        <div class="section">
            <div class="container">
                <div class="quiz-header animate-slide-in-up">
                    <h1>Choose Coding Difficulty</h1>
                    <p style="color: var(--color-text-secondary);">Select a difficulty level to see problems</p>
                </div>

                <div class="difficulty-grid stagger-children">
                    <div class="difficulty-card easy" onclick="loadProblems('easy')">
                        <div class="difficulty-icon">
                            <i data-lucide="smile" style="color: var(--color-success-500);"></i>
                        </div>
                        <h3 class="difficulty-title">Easy</h3>
                        <p class="difficulty-description">Fundamental programming concepts</p>
                        <span class="badge badge-easy">Beginner Friendly</span>
                    </div>

                    <div class="difficulty-card medium" onclick="loadProblems('medium')">
                        <div class="difficulty-icon">
                            <i data-lucide="zap" style="color: var(--color-warning-500);"></i>
                        </div>
                        <h3 class="difficulty-title">Medium</h3>
                        <p class="difficulty-description">Data structures and algorithms</p>
                        <span class="badge badge-medium">Intermediate</span>
                    </div>

                    <div class="difficulty-card hard" onclick="loadProblems('hard')">
                        <div class="difficulty-icon">
                            <i data-lucide="flame" style="color: var(--color-error-500);"></i>
                        </div>
                        <h3 class="difficulty-title">Hard</h3>
                        <p class="difficulty-description">Complex algorithms and optimization</p>
                        <span class="badge badge-hard">Advanced</span>
                    </div>
                </div>
            </div>
        </div>
    `;

    router.render(html);

    // Make loadProblems globally available
    window.loadProblems = async (difficulty) => {
        try {
            showToast('Loading problems...', 'info');
            const problems = await api.getCodingProblems(difficulty).catch(() =>
                generateMockProblems(difficulty)
            );
            state.setCodingDifficulty(difficulty);
            state.setCodingProblems(problems);
            router.navigate('coding/list');
        } catch (error) {
            showToast('Failed to load problems', 'error');
        }
    };
}

// Mock problems for demo
function generateMockProblems(difficulty) {
    return [
        {
            id: 1,
            title: "Two Sum",
            difficulty: difficulty,
            description: "Given an array of integers, return indices of the two numbers that add up to a target.",
            starterCode: "def two_sum(nums, target):\n    # Your code here\n    pass"
        },
        {
            id: 2,
            title: "Reverse String",
            difficulty: difficulty,
            description: "Write a function that reverses a string.",
            starterCode: "def reverse_string(s):\n    # Your code here\n    pass"
        },
        {
            id: 3,
            title: "Valid Palindrome",
            difficulty: difficulty,
            description: "Determine if a string is a palindrome, ignoring non-alphanumeric characters.",
            starterCode: "def is_palindrome(s):\n    # Your code here\n    pass"
        }
    ];
}

// Coding Problem List
export async function renderCodingList() {
    const currentState = state.getState();
    const problems = currentState.coding.problems || [];
    const difficulty = currentState.coding.difficulty || 'all';

    const problemsHTML = problems.map(problem => `
        <div class="problem-card" onclick="window.location.hash = 'coding/practice/${problem.id}'">
            <div class="problem-card-header">
                <div>
                    <h3 class="problem-card-title">${problem.title}</h3>
                    <p class="problem-card-description">${problem.description}</p>
                </div>
                <span class="badge badge-${problem.difficulty}">${problem.difficulty}</span>
            </div>
        </div>
    `).join('');

    const html = `
        <div class="section">
            <div class="container">
                <div class="dashboard-header animate-slide-in-up">
                    <h1>Coding Problems</h1>
                    <p class="dashboard-subtitle">Difficulty: <span class="badge badge-${difficulty}">${difficulty}</span></p>
                </div>

                <div class="problem-list stagger-children">
                    ${problemsHTML || '<p style="text-align: center; color: var(--color-text-secondary);">No problems available</p>'}
                </div>

                <div style="margin-top: var(--space-8); text-align: center;">
                    <button class="btn btn-secondary" onclick="window.location.hash = 'coding'">
                        <i data-lucide="arrow-left"></i>
                        Back to Difficulty Selection
                    </button>
                </div>
            </div>
        </div>
    `;

    router.render(html);
}

export default renderCodingDifficulty;
