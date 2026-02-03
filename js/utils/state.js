/**
 * State Management
 * AI Learning Platform
 * 
 * Simple reactive state management
 */

class StateManager {
    constructor() {
        this.state = {
            user: null,
            currentPage: 'home',
            quiz: {
                difficulty: null,
                questions: [],
                currentQuestion: 0,
                answers: [],
                results: null,
            },
            coding: {
                difficulty: null,
                problems: [],
                currentProblem: null,
                code: '',
                testResults: null,
            },
            dashboard: {
                stats: null,
                progress: null,
                skills: [],
            },
            loading: false,
            error: null,
        };

        this.listeners = new Map();
    }

    /**
     * Get current state
     */
    getState() {
        return { ...this.state };
    }

    /**
     * Update state
     */
    setState(updates) {
        const oldState = { ...this.state };
        this.state = {
            ...this.state,
            ...updates,
        };

        // Notify listeners
        this.notify(oldState, this.state);
    }

    /**
     * Update nested state
     */
    updateNested(path, value) {
        const keys = path.split('.');
        const newState = { ...this.state };
        let current = newState;

        for (let i = 0; i < keys.length - 1; i++) {
            current[keys[i]] = { ...current[keys[i]] };
            current = current[keys[i]];
        }

        current[keys[keys.length - 1]] = value;
        this.state = newState;
        this.notify({}, this.state);
    }

    /**
     * Subscribe to state changes
     */
    subscribe(key, callback) {
        if (!this.listeners.has(key)) {
            this.listeners.set(key, []);
        }
        this.listeners.get(key).push(callback);

        // Return unsubscribe function
        return () => {
            const callbacks = this.listeners.get(key);
            const index = callbacks.indexOf(callback);
            if (index > -1) {
                callbacks.splice(index, 1);
            }
        };
    }

    /**
     * Notify listeners
     */
    notify(oldState, newState) {
        this.listeners.forEach((callbacks, key) => {
            callbacks.forEach(callback => {
                callback(newState, oldState);
            });
        });
    }

    // ===== Quiz State Methods =====

    setQuizDifficulty(difficulty) {
        this.updateNested('quiz.difficulty', difficulty);
    }

    setQuizQuestions(questions) {
        this.updateNested('quiz.questions', questions);
        this.updateNested('quiz.currentQuestion', 0);
        this.updateNested('quiz.answers', []);
    }

    setQuizAnswer(questionIndex, answer) {
        const answers = [...this.state.quiz.answers];
        answers[questionIndex] = answer;
        this.updateNested('quiz.answers', answers);
    }

    nextQuestion() {
        const current = this.state.quiz.currentQuestion;
        const total = this.state.quiz.questions.length;
        if (current < total - 1) {
            this.updateNested('quiz.currentQuestion', current + 1);
        }
    }

    previousQuestion() {
        const current = this.state.quiz.currentQuestion;
        if (current > 0) {
            this.updateNested('quiz.currentQuestion', current - 1);
        }
    }

    setQuizResults(results) {
        this.updateNested('quiz.results', results);
    }

    resetQuiz() {
        this.updateNested('quiz', {
            difficulty: null,
            questions: [],
            currentQuestion: 0,
            answers: [],
            results: null,
        });
    }

    // ===== Coding State Methods =====

    setCodingDifficulty(difficulty) {
        this.updateNested('coding.difficulty', difficulty);
    }

    setCodingProblems(problems) {
        this.updateNested('coding.problems', problems);
    }

    setCurrentProblem(problem) {
        this.updateNested('coding.currentProblem', problem);
        this.updateNested('coding.code', problem?.starterCode || '');
    }

    setCode(code) {
        this.updateNested('coding.code', code);
    }

    setTestResults(results) {
        this.updateNested('coding.testResults', results);
    }

    resetCoding() {
        this.updateNested('coding', {
            difficulty: null,
            problems: [],
            currentProblem: null,
            code: '',
            testResults: null,
        });
    }

    // ===== Dashboard State Methods =====

    setDashboardStats(stats) {
        this.updateNested('dashboard.stats', stats);
    }

    setSkills(skills) {
        this.updateNested('dashboard.skills', skills);
    }

    setProgress(progress) {
        this.updateNested('dashboard.progress', progress);
    }

    // ===== UI State Methods =====

    setCurrentPage(page) {
        this.updateNested('currentPage', page);
    }

    setLoading(loading) {
        this.updateNested('loading', loading);
    }

    setError(error) {
        this.updateNested('error', error);
    }

    clearError() {
        this.updateNested('error', null);
    }
}

// Create singleton instance
const state = new StateManager();

export default state;
