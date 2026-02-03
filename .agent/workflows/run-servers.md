---
description: How to start both backend and frontend servers
---

# Running AdaptiveLearn Servers

This workflow describes how to start both the backend (Flask) and frontend servers for the AdaptiveLearn platform.

## Prerequisites

- Python 3.8+ installed
- Node.js installed (for frontend server)
- All dependencies installed

## Step 1: Start Backend Server (Port 5000)

Open a terminal in the project root directory and run:

```bash
cd c:\personalized_learning_ai
python app.py
```

**Expected Output:**
```
🚀 AI Learning Platform initializing...
 * Serving Flask app 'app'
 * Debug mode: on
 * Running on http://127.0.0.1:5000
```

**Backend Features:**
- Quiz API endpoints
- Coding problem management
- Skill tracking system
- Streak calculation
- Smart recommendations
- Code execution engine

## Step 2: Start Frontend Server (Port 3000)

// turbo
Open a **new terminal** and run:

```bash
cd c:\personalized_learning_ai
npm run dev
```

**Alternative (if http-server not available):**
```bash
cd c:\personalized_learning_ai
python -m http.server 3000
```

**Expected Output:**
```
Starting up http-server, serving ./
Available on:
  http://127.0.0.1:3000
Hit CTRL-C to stop the server
```

**Note:** The server is now configured to bind ONLY to localhost (127.0.0.1) for security. Network IPs will NOT be exposed.

## Step 3: Access the Application

Open your browser and navigate to:

```
http://localhost:3000
```

## Troubleshooting

### Backend Issues

**Port 5000 already in use:**
```bash
# Windows: Find and kill process on port 5000
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

**Database errors:**
```bash
# Delete and reinitialize database
del learning.db
python app.py
```

### Frontend Issues

**Port 3000 already in use:**
```bash
# Use a different port
npx http-server -p 3001
```

**CORS errors:**
- Ensure backend is running on port 5000
- Check browser console for specific errors
- Verify CORS is enabled in `app.py`

## Features to Test

### Task 1: Skill Section ✅
1. Navigate to Dashboard
2. Scroll to "Your Skills" section
3. Verify all skills are displayed (including "Not Started" ones)
4. Check category grouping (Logic, Advanced, Architecture)
5. Verify gradient borders on skill cards
6. Complete a quiz and verify skill progress updates

### Task 2: Dark/Light Mode Toggle ✅
1. Click the theme toggle button in the navbar (moon/sun icon)
2. Verify smooth transition between themes
3. Check that all pages respect the theme
4. Refresh the page and verify theme persists
5. Test on different pages (Dashboard, Quiz, Coding, Skills)

### Task 3: Learning Streak ✅
1. Complete a quiz or coding problem
2. Check the streak counter on the dashboard
3. Verify fire emoji 🔥 appears
4. Complete another activity the next day
5. Verify streak increments

### Task 4: Smart Recommendations ✅
1. Complete several quizzes with low accuracy (< 50%)
2. Return to dashboard
3. Verify "Recommended Practice" card appears
4. Check that recommendations show:
   - Weak skill name
   - Reason for recommendation
   - Suggested quiz difficulty
   - Relevant coding problems
5. Click quick action buttons to start recommended practice

## API Endpoints Reference

### Dashboard & Stats
- `GET /api/dashboard/stats` - Get dashboard statistics
- `GET /api/skills/mastery` - Get all skills with progress

### Streak System
- `GET /api/streak/current` - Get current streak data

### Recommendations
- `GET /api/recommendations` - Get personalized practice recommendations

### Quiz
- `GET /api/quiz/questions?difficulty=easy` - Get quiz questions
- `POST /api/quiz/submit` - Submit quiz answers

### Coding
- `GET /api/coding/problems?difficulty=Easy` - Get coding problems
- `GET /api/coding/problems/<id>` - Get specific problem
- `POST /api/coding/execute` - Run code (visible tests only)
- `POST /api/coding/submit` - Submit code (all tests)

## Development Notes

- Backend runs in debug mode by default (auto-reload on file changes)
- Frontend requires manual refresh after code changes
- Database is SQLite (learning.db) - easy to reset for testing
- All API calls use CORS - safe for local development

## Production Deployment

For production deployment:

1. **Backend:**
   - Set `app.run(debug=False)`
   - Use Gunicorn or uWSGI
   - Configure proper database (PostgreSQL)
   - Set environment variables for secrets

2. **Frontend:**
   - Build optimized bundle
   - Serve with Nginx or Apache
   - Configure API base URL
   - Enable HTTPS

---

**Last Updated:** 2026-01-31
**Version:** 1.0
