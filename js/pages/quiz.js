/**
 * Quiz Pages
 * AI Learning Platform
 */

import router from '../utils/router.js';
import api from '../utils/api.js';
import state from '../utils/state.js';
import { showToast } from '../components/navigation.js';

// Quiz Difficulty Selection
export async function renderQuizDifficulty() {
    const html = `
        <div class="section">
            <div class="container">
                <div class="quiz-header animate-slide-in-up">
                    <h1>Choose Quiz Difficulty</h1>
                    <p style="color: var(--color-text-secondary);">Select a difficulty level to begin</p>
                </div>

                <div class="difficulty-grid stagger-children">
                    <div class="difficulty-card easy" onclick="startQuiz('easy')">
                        <div class="difficulty-icon">
                            <i data-lucide="smile" style="color: var(--color-success-500);"></i>
                        </div>
                        <h3 class="difficulty-title">Easy</h3>
                        <p class="difficulty-description">Perfect for beginners and warm-up</p>
                        <span class="badge badge-easy">Beginner</span>
                    </div>

                    <div class="difficulty-card medium" onclick="startQuiz('medium')">
                        <div class="difficulty-icon">
                            <i data-lucide="zap" style="color: var(--color-warning-500);"></i>
                        </div>
                        <h3 class="difficulty-title">Medium</h3>
                        <p class="difficulty-description">Challenge yourself with intermediate questions</p>
                        <span class="badge badge-medium">Intermediate</span>
                    </div>

                    <div class="difficulty-card hard" onclick="startQuiz('hard')">
                        <div class="difficulty-icon">
                            <i data-lucide="flame" style="color: var(--color-error-500);"></i>
                        </div>
                        <h3 class="difficulty-title">Hard</h3>
                        <p class="difficulty-description">Test your expertise with advanced topics</p>
                        <span class="badge badge-hard">Advanced</span>
                    </div>
                </div>
            </div>
        </div>
    `;

    router.render(html);

    // Make startQuiz globally available
    window.startQuiz = async (difficulty) => {
        try {
            showToast('Loading quiz...', 'info');
            const questions = await api.getQuizQuestions(difficulty).catch(() =>
                generateMockQuestions(difficulty)
            );
            state.setQuizDifficulty(difficulty);
            state.setQuizQuestions(questions);
            router.navigate('quiz/attempt');
        } catch (error) {
            showToast('Failed to load quiz', 'error');
        }
    };
}

// Mock questions for demo
function generateMockQuestions(difficulty) {
    return [
        {
            id: 1,
            question: "What is the time complexity of binary search?",
            options: ["O(n)", "O(log n)", "O(n²)", "O(1)"],
            correctAnswer: 1
        },
        {
            id: 2,
            question: "Which data structure uses LIFO?",
            options: ["Queue", "Stack", "Array", "Tree"],
            correctAnswer: 1
        },
        {
            id: 3,
            question: "What does HTML stand for?",
            options: ["Hyper Text Markup Language", "High Tech Modern Language", "Home Tool Markup Language", "Hyperlinks and Text Markup Language"],
            correctAnswer: 0
        }
    ];
}

export default renderQuizDifficulty;
