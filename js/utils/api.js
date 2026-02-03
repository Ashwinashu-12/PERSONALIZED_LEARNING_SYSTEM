/**
 * API Service
 * AI Learning Platform
 * 
 * Handles all API communication with the backend
 */

const API_BASE_URL = 'http://localhost:5000/api';

class APIService {
    constructor() {
        this.baseURL = API_BASE_URL;
    }

    /**
     * Make HTTP request
     */
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers,
            },
            ...options,
        };

        try {
            console.log(`🌐 API Request: ${options.method || 'GET'} ${url}`);
            const response = await fetch(url, config);

            console.log(`📡 API Response: ${response.status} ${response.statusText}`);

            if (!response.ok) {
                const errorText = await response.text().catch(() => 'No error details');
                console.error(`❌ HTTP Error ${response.status}:`, errorText);
                throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
            }

            const data = await response.json();
            console.log(`✅ API Data received:`, data);
            return data;
        } catch (error) {
            console.error('❌ API request failed:', {
                url,
                error: error.message,
                stack: error.stack
            });
            throw error;
        }
    }

    /**
     * GET request
     */
    async get(endpoint) {
        return this.request(endpoint, { method: 'GET' });
    }

    /**
     * POST request
     */
    async post(endpoint, data) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    /**
     * PUT request
     */
    async put(endpoint, data) {
        return this.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    }

    /**
     * DELETE request
     */
    async delete(endpoint) {
        return this.request(endpoint, { method: 'DELETE' });
    }

    // ===== Dashboard APIs =====

    async getDashboardStats() {
        return this.get('/dashboard/stats');
    }

    async getProgress() {
        return this.get('/progress');
    }

    // ===== Quiz APIs =====

    async getQuizQuestions(difficulty) {
        return this.get(`/quiz/questions?difficulty=${difficulty}`);
    }

    async submitQuiz(answers) {
        return this.post('/quiz/submit', { answers });
    }

    async getQuizHistory() {
        return this.get('/quiz/history');
    }

    // ===== Coding APIs =====

    async getCodingProblems(difficulty = null) {
        const query = difficulty ? `?difficulty=${difficulty}` : '';
        return this.get(`/coding/problems${query}`);
    }

    async getCodingProblem(id) {
        return this.get(`/coding/problems/${id}`);
    }

    async executeCode(problemId, code, language = 'python') {
        return this.post('/coding/execute', {
            problemId,
            code,
            language,
        });
    }

    async submitCode(problemId, code, language = 'python') {
        return this.post('/coding/submit', {
            problemId,
            code,
            language,
        });
    }

    async getAIHint(problemId, code) {
        return this.post('/coding/hint', {
            problemId,
            code,
        });
    }

    async getCodingHistory() {
        return this.get('/coding/history');
    }

    // ===== Skill APIs =====

    async getSkillMastery() {
        return this.get('/skills/mastery');
    }

    // ===== Streak & Recommendations =====

    async getStreak() {
        // Note: Backend endpoint is /api/streak/current
        // Since baseURL already ends with /api, we use /streak/current
        return this.get('/streak/current');
    }

    async getRecommendations() {
        return this.get('/recommendations');
    }
}


// Create singleton instance
const api = new APIService();

export default api;
