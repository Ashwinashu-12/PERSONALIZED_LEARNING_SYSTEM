/**
 * Main Application
 * AI Learning Platform
 * 
 * Entry point and route configuration
 */

import router from './utils/router.js';
import state from './utils/state.js';
import { initNavigation, setLoading } from './components/navigation.js';
import renderHome from './pages/home.js';
import { renderDashboard } from './pages/dashboard.js';
import renderQuizDifficulty from './pages/quiz.js';
import renderCodingDifficulty, { renderCodingList } from './pages/coding.js';
import { renderSkills } from './pages/skills.js';
import { renderSkillDetail } from './pages/skill-detail.js';

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}

function initApp() {
    console.log('🚀 AI Learning Platform initializing...');

    // Initialize navigation
    initNavigation();

    // Initialize Lucide icons
    if (window.lucide) {
        window.lucide.createIcons();
    }

    // Register routes
    registerRoutes();

    // Subscribe to loading state
    state.subscribe('loading', (newState) => {
        setLoading(newState.loading);
    });

    console.log('✅ App initialized successfully');
}

function registerRoutes() {
    // Home page
    router.register('home', renderHome);
    router.register('', renderHome);

    // Dashboard
    router.register('dashboard', renderDashboard);

    // Quiz routes
    router.register('quiz', renderQuizDifficulty);
    router.register('quiz/difficulty', renderQuizDifficulty);
    router.register('quiz/attempt', renderQuizAttempt);
    router.register('quiz/result', renderQuizResult);

    // Coding routes
    router.register('coding', renderCodingDifficulty);
    router.register('coding/difficulty', renderCodingDifficulty);
    router.register('coding/list', renderCodingList);
    router.register('coding/practice/:id', renderCodingPractice);
    router.register('coding/result', renderCodingResult);

    // Skills routes
    router.register('skills', renderSkills);
    router.register('skills/detail/:name', renderSkillDetail);

    // Initial route handling after registration
    router.handleRoute(window.location.hash || '#home');
}

// Quiz Attempt Page (placeholder)
function renderQuizAttempt() {
    const currentState = state.getState();
    const questions = currentState.quiz.questions || [];
    const currentIndex = currentState.quiz.currentQuestion || 0;
    const question = questions[currentIndex];

    if (!question) {
        router.navigate('quiz');
        return;
    }

    const html = `
        <div class="quiz-container">
            <div class="quiz-header animate-slide-in-up">
                <h1>Quiz in Progress</h1>
            </div>
            
            <div class="quiz-progress animate-slide-in-up">
                <div class="quiz-progress-text">
                    <span>Question ${currentIndex + 1} of ${questions.length}</span>
                    <span>${Math.round((currentIndex / questions.length) * 100)}%</span>
                </div>
                <div class="progress-container">
                    <div class="progress-bar" style="width: ${(currentIndex / questions.length) * 100}%"></div>
                </div>
            </div>
            
            <div class="quiz-question animate-slide-in-up">
                <div class="question-number">Question ${currentIndex + 1}</div>
                <h2 class="question-text">${question.question}</h2>
                
                <div class="quiz-options">
                    ${question.options.map((option, index) => `
                        <div class="quiz-option" onclick="selectAnswer(${index})">
                            <div class="option-label">${String.fromCharCode(65 + index)}</div>
                            <div class="option-text">${option}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
            
            <div class="quiz-actions animate-slide-in-up">
                <button class="btn btn-secondary" onclick="previousQuestion()" ${currentIndex === 0 ? 'disabled' : ''}>
                    <i data-lucide="arrow-left"></i>
                    Previous
                </button>
                <button class="btn btn-primary" onclick="nextQuestion()">
                    ${currentIndex === questions.length - 1 ? 'Finish' : 'Next'}
                    <i data-lucide="arrow-right"></i>
                </button>
            </div>
        </div>
    `;

    router.render(html);

    // Add global functions
    window.selectAnswer = (index) => {
        state.setQuizAnswer(currentIndex, index);
        document.querySelectorAll('.quiz-option').forEach((opt, i) => {
            opt.classList.toggle('selected', i === index);
        });
    };

    window.nextQuestion = () => {
        if (currentIndex === questions.length - 1) {
            router.navigate('quiz/result');
        } else {
            state.nextQuestion();
            renderQuizAttempt();
        }
    };

    window.previousQuestion = () => {
        state.previousQuestion();
        renderQuizAttempt();
    };
}

// Quiz Result Page - Enhanced with backend submission
async function renderQuizResult() {
    const currentState = state.getState();
    const questions = currentState.quiz.questions || [];
    const answers = currentState.quiz.answers || [];
    const difficulty = currentState.quiz.difficulty || 'easy';

    let correct = 0;
    const answerMap = {};

    questions.forEach((q, i) => {
        // Check if answer matches - handle both 'answer' and 'correctAnswer' fields
        const correctAnswer = q.answer || q.correctAnswer;
        const isCorrect = answers[i] !== undefined && q.options[answers[i]] === correctAnswer;
        if (isCorrect) {
            correct++;
        }
        // Build answer map for API submission
        answerMap[q.id] = q.options[answers[i]] || '';
    });

    const percentage = Math.round((correct / questions.length) * 100);

    // Submit quiz results to backend
    let submissionSuccess = false;
    try {
        const response = await api.post('/quiz/submit', {
            difficulty: difficulty,
            answers: answerMap
        });
        submissionSuccess = true;
        console.log('✅ Quiz submitted successfully:', response);

        // Show success toast with skill updates
        showToast(`Quiz complete! ${percentage}% score - Skills updated`, 'success');
    } catch (error) {
        console.error('❌ Failed to submit quiz:', error);
        showToast('Quiz completed but failed to save results', 'warning');
    }

    const html = `
        <div class="results-container">
            <div class="results-header animate-slide-in-up">
                <h1>Quiz Complete! 🎉</h1>
                <div class="results-score">${percentage}%</div>
                <p class="results-message">
                    You got ${correct} out of ${questions.length} questions correct
                </p>
                ${submissionSuccess ? `
                    <div class="success-badge">
                        <i data-lucide="check-circle"></i>
                        <span>Results saved & skills updated!</span>
                    </div>
                ` : ''}
            </div>
            
            <div class="results-stats stagger-children">
                <div class="stats-card">
                    <div class="stats-icon">
                        <i data-lucide="check-circle"></i>
                    </div>
                    <div class="stats-value">${correct}</div>
                    <div class="stats-label">Correct</div>
                </div>
                
                <div class="stats-card">
                    <div class="stats-icon">
                        <i data-lucide="x-circle"></i>
                    </div>
                    <div class="stats-value">${questions.length - correct}</div>
                    <div class="stats-label">Incorrect</div>
                </div>
                
                <div class="stats-card">
                    <div class="stats-icon">
                        <i data-lucide="percent"></i>
                    </div>
                    <div class="stats-value">${percentage}%</div>
                    <div class="stats-label">Score</div>
                </div>
            </div>
            
            <div style="text-align: center; margin-top: var(--space-8);" class="animate-slide-in-up">
                <button class="btn btn-primary btn-lg" onclick="window.location.hash = 'quiz'">
                    <i data-lucide="refresh-cw"></i>
                    Take Another Quiz
                </button>
                <button class="btn btn-secondary btn-lg" onclick="window.location.hash = 'dashboard'" style="margin-left: var(--space-4);">
                    <i data-lucide="home"></i>
                    Back to Dashboard
                </button>
                <button class="btn btn-ghost btn-lg" onclick="window.location.hash = 'skills'" style="margin-left: var(--space-4);">
                    <i data-lucide="map"></i>
                    View Skills
                </button>
            </div>
        </div>
    `;

    router.render(html);

}

// Coding Practice Page
async function renderCodingPractice(params) {
    const id = parseInt(params.id);
    let problem = state.getState().coding.problems?.find(p => p.id === id);

    if (!problem) {
        try {
            showToast('Problem not found', 'error');
            router.navigate('coding/list');
            return;
        } catch (e) {
            console.error(e);
        }
    }

    // Starter code templates
    const templates = {
        python: problem.starterCode || `def solve():\n    # Write your code here\n    pass`,
        c: `#include <stdio.h>\n\nint main() {\n    // Write your code here\n    return 0;\n}`,
        cpp: `#include <iostream>\nusing namespace std;\n\nint main() {\n    // Write your code here\n    return 0;\n}`,
        java: `public class Solution {\n    public static void main(String[] args) {\n        // Write your code here\n    }\n}`
    };

    const html = `
        <div class="coding-practice-container" style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; height: calc(100vh - 100px); padding: 1rem;">
            <!-- Left Panel: Problem Description -->
            <div class="problem-panel" style="overflow-y: auto; padding-right: 1rem;">
                <div class="animate-slide-in-up">
                    <button class="btn btn-sm btn-ghost" onclick="window.location.hash = 'coding/list'" style="margin-bottom: 1rem;">
                        <i data-lucide="arrow-left"></i> Back to Problems
                    </button>
                    
                    <div class="problem-header">
                        <h1>${problem.title}</h1>
                        <span class="badge badge-${problem.difficulty.toLowerCase()}">${problem.difficulty}</span>
                    </div>

                    <div class="problem-description" style="margin-top: 2rem; line-height: 1.6;">
                        <h3>Description</h3>
                        <p>${problem.description}</p>
                    </div>

                    ${problem.test_cases ? `
                    <div class="test-cases" style="margin-top: 2rem;">
                        <h3>Examples</h3>
                        ${problem.test_cases.slice(0, 2).map((tc, i) => `
                            <div class="card" style="margin-bottom: 1rem; background: var(--color-surface);">
                                <div class="card-body">
                                    <div style="font-family: monospace;">
                                        <strong>Input:</strong> ${tc.input}<br>
                                        <strong>Output:</strong> ${tc.output}
                                    </div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                    ` : ''}

                    <div class="hints-section" style="margin-top: 2rem;">
                         <button class="btn btn-secondary btn-sm" onclick="toggleHints()">
                            <i data-lucide="lightbulb"></i> Show/Hide Hints
                         </button>
                         <div id="hints-content" style="display: none; margin-top: 1rem;">
                            <ul style="list-style-type: disc; padding-left: 1.5rem;">
                                ${problem.hints ? problem.hints.map(h => `<li>${h}</li>`).join('') : '<li>No hints available</li>'}
                            </ul>
                         </div>
                    </div>
                </div>
            </div>

            <!-- Right Panel: Code Editor -->
            <div class="editor-panel" style="display: flex; flex-direction: column;">
                <div class="card" style="flex: 1; display: flex; flex-direction: column; overflow: hidden;">
                    <div class="card-header" style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--color-border);">
                        
                        <div class="language-selector" style="display: flex; align-items: center; gap: 0.5rem;">
                             <label style="color: var(--color-text-secondary); font-size: 0.875rem;">Language:</label>
                             <select id="language-select" onchange="changeLanguage()" style="background: var(--color-background); color: var(--color-text); border: 1px solid var(--color-border); padding: 0.25rem 0.5rem; border-radius: 4px;">
                                <option value="python">Python 3</option>
                                <option value="c">C</option>
                                <option value="cpp">C++</option>
                                <option value="java">Java</option>
                             </select>
                        </div>

                        <div class="editor-actions">
                            <button class="btn btn-secondary btn-sm" onclick="runCode(${problem.id})">
                                <i data-lucide="play"></i> Run Code
                            </button>
                            <button class="btn btn-primary btn-sm" onclick="submitCode(${problem.id})">
                                <i data-lucide="send"></i> Submit
                            </button>
                        </div>
                    </div>
                    <div class="card-body" style="padding: 0; flex: 1; position: relative;">
                        <!-- Monaco Container -->
                        <div id="monaco-editor-container" style="width: 100%; height: 100%;"></div>
                    </div>
                </div>

                <!-- Output Terminal / Results -->
                <div id="execution-result" class="card" style="margin-top: 1rem; height: 300px; display: none; overflow-y: auto; background: #1e1e1e; border: 1px solid var(--color-border);">
                    <div class="card-body" style="padding: 1rem;">
                        <div id="result-header" style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem; border-bottom: 1px solid var(--color-border); padding-bottom: 1rem;">
                            <!-- Status Header Injected Here -->
                            <h3 style="margin: 0;">Output</h3>
                        </div>
                        <div id="result-content" style="font-family: monospace;"></div>
                    </div>
                </div>
            </div>
        </div>
    `;

    router.render(html);

    // Initialize Monaco Editor
    const initMonaco = () => {
        if (window.require) {
            window.require.config({ paths: { 'vs': 'https://unpkg.com/monaco-editor@0.45.0/min/vs' } });
            window.require(['vs/editor/editor.main'], function () {
                if (window.editorInstance) {
                    window.editorInstance.dispose();
                }

                const container = document.getElementById('monaco-editor-container');
                if (container) {
                    window.editorInstance = monaco.editor.create(container, {
                        value: templates.python,
                        language: 'python',
                        theme: 'vs-dark',
                        automaticLayout: true,
                        minimap: { enabled: false },
                        fontSize: 14,
                        scrollBeyondLastLine: false,
                        padding: { top: 16 }
                    });
                }
            });
        } else {
            // Retry if loader not ready yet
            setTimeout(initMonaco, 100);
        }
    };

    // Start initialization
    // Give a small buffer for DOM render
    setTimeout(initMonaco, 50);

    // Make functions global
    window.toggleHints = () => {
        const el = document.getElementById('hints-content');
        el.style.display = el.style.display === 'none' ? 'block' : 'none';
    };

    window.changeLanguage = () => {
        const lang = document.getElementById('language-select').value;
        if (window.editorInstance) {
            const model = window.editorInstance.getModel();
            monaco.editor.setModelLanguage(model, lang);
            window.editorInstance.setValue(templates[lang]);
        }
    };

    // Helper to render output
    const renderResults = (results, allPassed, passedCount, totalTests, isSubmit) => {
        const resultHeader = document.getElementById('result-header');
        const contentDiv = document.getElementById('result-content');

        // Status Color & Icon
        const statusColor = allPassed ? 'var(--color-success-500)' : 'var(--color-error-500)';
        const statusText = allPassed ? 'Accepted' : 'Wrong Answer';
        const icon = allPassed ? '<i data-lucide="check-circle"></i>' : '<i data-lucide="x-circle"></i>';

        resultHeader.innerHTML = `
            <div style="display: flex; align-items: center; gap: 0.5rem; color: ${statusColor};">
                ${icon}
                <h3 style="margin: 0; font-size: 1.25rem;">${statusText}</h3>
            </div>
            <div style="color: var(--color-text-secondary); font-size: 0.9rem;">
                ${passedCount} / ${totalTests} Test Cases Passed
            </div>
        `;
        // Re-init icon
        if (window.lucide) window.lucide.createIcons();

        let html = '<div style="display: flex; flex-direction: column; gap: 0.75rem;">';

        results.forEach((res, idx) => {
            const isHidden = !res.input && !res.expected && isSubmit;
            // Note: API returns details for submitted hidden tests too in our implementation, 
            // but we might want to hide details for "Hidden" tests if they were truly hidden.
            // Our current backend returns details even for hidden tests to help learning.
            // Let's assume we show what backend sends.

            const caseStatus = res.passed ? 'Passed' : 'Failed';
            const caseColor = res.passed ? 'var(--color-success-500)' : 'var(--color-error-500)';
            const borderColor = res.passed ? 'var(--color-success-500)' : 'var(--color-error-500)';

            html += `
                <div style="background: rgba(255,255,255,0.03); border-radius: 6px; overflow: hidden; border-left: 4px solid ${borderColor};">
                    <div style="padding: 0.75rem; display: flex; justify-content: space-between; align-items: center; background: rgba(0,0,0,0.2);">
                        <span style="font-weight: 600; color: var(--color-text);">Test Case ${idx + 1}</span>
                        <span style="color: ${caseColor}; font-size: 0.85rem; font-weight: 500;">${caseStatus}</span>
                    </div>
                    <div style="padding: 0.75rem; font-family: 'JetBrains Mono', monospace; font-size: 0.85rem; color: #ccc;">
                        <div style="margin-bottom: 0.5rem;">
                            <span style="color: var(--color-text-secondary);">Input:</span>
                            <div style="background: #111; padding: 0.5rem; border-radius: 4px; margin-top: 0.25rem; white-space: pre-wrap;">${res.input}</div>
                        </div>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                            <div>
                                <span style="color: var(--color-text-secondary);">Output:</span>
                                <div style="background: #111; padding: 0.5rem; border-radius: 4px; margin-top: 0.25rem; white-space: pre-wrap;">${res.output}</div>
                            </div>
                            <div>
                                <span style="color: var(--color-text-secondary);">Expected:</span>
                                <div style="background: #111; padding: 0.5rem; border-radius: 4px; margin-top: 0.25rem; white-space: pre-wrap;">${res.expected}</div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        });
        html += '</div>';

        contentDiv.innerHTML = html;

        if (allPassed && isSubmit) {
            contentDiv.innerHTML += `
                <div style="margin-top: 1.5rem; text-align: center; padding: 2rem; background: rgba(16, 185, 129, 0.1); border-radius: 8px;">
                    <i data-lucide="trophy" style="width: 48px; height: 48px; color: var(--color-success-500); margin-bottom: 1rem;"></i>
                    <h2 style="color: var(--color-success-500);">Congratulations!</h2>
                    <p style="color: var(--color-text-secondary); font-size: 1.1rem; margin-top: 0.5rem;">
                        ✅ Accepted — All test cases passed. Logic is correct.
                    </p>
                    <button class="btn btn-primary" onclick="window.location.hash = 'coding/list'" style="margin-top: 1rem;">Next Problem</button>
                </div>
             `;
            if (window.lucide) window.lucide.createIcons();
        }
    };

    window.runCode = async (probId) => {
        let code = '';
        if (window.editorInstance) {
            code = window.editorInstance.getValue();
        } else {
            alert('Editor not initialized'); return;
        }

        const lang = document.getElementById('language-select').value;
        const resultDiv = document.getElementById('execution-result');
        const resultContent = document.getElementById('result-content');

        resultDiv.style.display = 'block';
        document.getElementById('result-header').innerHTML = '<h3>Running Code...</h3>';
        resultContent.innerHTML = '<div style="text-align:center; padding: 2rem;"><div class="spinner"></div></div>';

        try {
            const response = await import('./utils/api.js').then(m => m.default.executeCode(probId, code, lang));

            let passedCount = 0;
            response.results.forEach(r => { if (r.passed) passedCount++; });
            const allPassed = passedCount === response.results.length;

            renderResults(response.results, allPassed, passedCount, response.results.length, false);

        } catch (err) {
            resultContent.innerHTML = `<span style="color: var(--color-error-500);">Error: ${err.message}</span>`;
        }
    };

    window.submitCode = async (probId) => {
        let code = '';
        if (window.editorInstance) {
            code = window.editorInstance.getValue();
        } else {
            alert('Editor not initialized'); return;
        }

        const lang = document.getElementById('language-select').value;
        const resultDiv = document.getElementById('execution-result');
        const resultContent = document.getElementById('result-content');

        resultDiv.style.display = 'block';
        document.getElementById('result-header').innerHTML = '<h3>Submitting...</h3>';
        resultContent.innerHTML = '<div style="text-align:center; padding: 2rem;"><div class="spinner"></div></div>';

        try {
            // Submit calls submitCode which returns { passed: bool, passedCount: int, totalTests: int, results: [] }
            const response = await import('./utils/api.js').then(m => m.default.submitCode(probId, code, lang));

            renderResults(response.results, response.passed, response.passedCount, response.totalTests, true);

        } catch (err) {
            resultContent.innerHTML = `<span style="color: var(--color-error-500);">Submission Error: ${err.message}</span>`;
        }
    };
}

// Coding Result Page (placeholder)
function renderCodingResult() {
    const html = `
        <div class="results-container">
            <div class="results-header animate-slide-in-up">
                <h1>Coding Results</h1>
                <p style="color: var(--color-text-secondary);">Results page coming soon</p>
            </div>
        </div>
    `;

    router.render(html);
}

// Export for debugging
window.app = {
    router,
    state,
};

console.log('📱 App ready! Navigate using the menu above.');
