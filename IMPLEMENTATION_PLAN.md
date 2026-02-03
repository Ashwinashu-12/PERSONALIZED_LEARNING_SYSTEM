# AdaptiveLearn Enhancement Implementation Plan

## Overview
This document outlines the implementation strategy for four critical features:
1. **Fix Skill Section** - Dynamic skill tracking with proficiency levels
2. **Dark/Light Mode Toggle** - Global theme system with persistence
3. **Learning Streak System** - Consecutive day activity tracking
4. **Smart Practice Recommendation** - AI-driven weak skill recommendations

---

## TASK 1: FIX SKILL SECTION (CRITICAL)

### Database Schema Changes

#### New Table: `skill_activity`
```sql
CREATE TABLE skill_activity (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    skill_id INTEGER,
    activity_type TEXT, -- 'quiz' or 'coding'
    question_id INTEGER,
    correct INTEGER, -- 1 or 0
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(skill_id) REFERENCES skills(id)
);
```

### Backend API Endpoints

#### `GET /api/skills/dashboard`
Returns enriched skill data for dashboard display:
```json
{
  "skills": [
    {
      "name": "Loops",
      "proficiency": "Intermediate",
      "progress": 65,
      "total_attempts": 12,
      "correct_attempts": 8,
      "recent_activity": [1, 0, 1, 1, 0]
    }
  ]
}
```

### Frontend Implementation
- Create new `SkillCard` component
- Display skill name, proficiency badge, progress bar
- Auto-update on quiz/coding completion
- Responsive grid layout (3 cols desktop, 2 tablet, 1 mobile)

---

## TASK 2: DARK/LIGHT MODE TOGGLE

### CSS Variable Strategy
```css
/* Light Mode Variables */
[data-theme="light"] {
  --color-background: hsl(240, 20%, 98%);
  --color-surface: hsl(240, 18%, 95%);
  --color-text-primary: hsl(240, 18%, 8%);
  /* ... */
}

/* Dark Mode (default) */
[data-theme="dark"] {
  /* existing variables */
}
```

### Implementation Steps
1. Add theme toggle button to navbar
2. Create `theme.js` utility for localStorage management
3. Apply `data-theme` attribute to `<html>` element
4. Add smooth transition animation (300ms)
5. Update all pages to respect theme

### LocalStorage Structure
```json
{
  "theme": "dark" | "light"
}
```

---

## TASK 3: LEARNING STREAK SYSTEM

### Database Schema Changes

#### New Table: `user_activity`
```sql
CREATE TABLE user_activity (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    activity_date DATE UNIQUE,
    quiz_count INTEGER DEFAULT 0,
    coding_count INTEGER DEFAULT 0
);
```

#### New Table: `streak_data`
```sql
CREATE TABLE streak_data (
    id INTEGER PRIMARY KEY,
    current_streak INTEGER DEFAULT 0,
    longest_streak INTEGER DEFAULT 0,
    last_activity_date DATE
);
```

### Backend API Endpoints

#### `GET /api/streak/current`
```json
{
  "current_streak": 5,
  "longest_streak": 12,
  "last_activity": "2026-01-31",
  "is_active_today": true
}
```

#### `POST /api/streak/update`
Called automatically after quiz/coding submission.

### Frontend Implementation
- Display streak card on dashboard
- Show fire emoji 🔥 with streak count
- Motivational messages ("Keep it up!", "On fire!")
- No negative messaging for broken streaks

---

## TASK 4: SMART PRACTICE RECOMMENDATION

### Algorithm Logic
```python
def get_recommendations(user_skills):
    weak_skills = [s for s in user_skills if s.accuracy < 50 and s.attempts >= 3]
    
    recommendations = []
    for skill in weak_skills:
        # Find relevant quiz difficulty
        if skill.mastery < 30:
            quiz_difficulty = "easy"
        elif skill.mastery < 60:
            quiz_difficulty = "medium"
        else:
            quiz_difficulty = "hard"
        
        # Find relevant coding problems
        problems = get_problems_by_skill(skill.name, quiz_difficulty)
        
        recommendations.append({
            "skill": skill.name,
            "reason": f"Accuracy in {skill.name} is {skill.accuracy}%",
            "quiz_difficulty": quiz_difficulty,
            "coding_problems": problems[:3]
        })
    
    return recommendations
```

### Backend API Endpoints

#### `GET /api/recommendations`
```json
{
  "recommendations": [
    {
      "skill": "Recursion",
      "reason": "Accuracy in Recursion is 35%",
      "quiz_difficulty": "medium",
      "coding_problems": [
        {"id": 12, "title": "Factorial", "difficulty": "Medium"},
        {"id": 13, "title": "Fibonacci", "difficulty": "Medium"}
      ]
    }
  ]
}
```

### Frontend Implementation
- Display recommendation card on dashboard
- Show skill name, reason, and suggested actions
- Quick action buttons to start recommended quiz/problem
- Update recommendations after each activity

---

## Design System Updates

### New Components
1. **SkillCard** - Modern card with gradient borders
2. **StreakBadge** - Animated fire icon with count
3. **ThemeToggle** - Smooth toggle switch
4. **RecommendationCard** - Highlighted card with CTA buttons

### Color Palette Additions
```css
--color-streak-fire: hsl(25, 95%, 55%);
--color-recommendation-bg: var(--color-primary-900);
--color-recommendation-border: var(--color-primary-600);
```

### Animation Enhancements
- Skill progress bar fill animation
- Streak count increment animation
- Theme transition fade
- Recommendation card pulse

---

## Implementation Order

### Phase 1: Database & Backend (Priority: Critical)
1. Update database schema (add new tables)
2. Implement skill tracking logic
3. Create streak calculation system
4. Build recommendation algorithm
5. Add all new API endpoints

### Phase 2: Theme System (Priority: High)
1. Create light mode CSS variables
2. Implement theme toggle component
3. Add localStorage persistence
4. Update all pages for theme support

### Phase 3: Frontend UI (Priority: High)
1. Redesign skill section on dashboard
2. Add streak display component
3. Create recommendation card
4. Integrate all new components

### Phase 4: Testing & Polish (Priority: Medium)
1. Test skill tracking accuracy
2. Verify streak calculation logic
3. Validate recommendation quality
4. Cross-browser theme testing
5. Mobile responsiveness check

---

## Success Criteria

### Task 1: Skill Section
- ✅ Skills derived from quiz + coding topics
- ✅ Each skill shows name, proficiency, progress bar
- ✅ Auto-updates on activity completion
- ✅ Visually clean and responsive

### Task 2: Theme Toggle
- ✅ Toggle switch in navbar
- ✅ Supports dark (default) and light mode
- ✅ Persists via localStorage
- ✅ Smooth transition animation
- ✅ All pages respect theme

### Task 3: Learning Streak
- ✅ Tracks consecutive active days
- ✅ Shows current streak on dashboard
- ✅ Resets after 1 day of inactivity
- ✅ Stored in database
- ✅ Motivational messaging only

### Task 4: Smart Recommendations
- ✅ Analyzes weak skills
- ✅ Recommends specific quiz difficulty
- ✅ Suggests relevant coding problems
- ✅ Shows clear reason for recommendation
- ✅ Displayed as dashboard card

---

## Technical Stack Confirmation
- **Backend**: Flask + SQLite (PostgreSQL ready)
- **Frontend**: Vanilla HTML/CSS/JS (no React needed for this phase)
- **Code Editor**: Monaco Editor (already integrated)
- **AI**: OpenAI for hints only (not for judging)

---

## File Structure

```
personalized_learning_ai/
├── app.py (updated with new endpoints)
├── learning.db (schema updated)
├── frontend/
│   ├── css/
│   │   ├── variables.css (light mode added)
│   │   ├── components.css (new components)
│   │   └── theme.css (NEW)
│   ├── js/
│   │   ├── utils/
│   │   │   └── theme.js (NEW)
│   │   ├── components/
│   │   │   ├── SkillCard.js (NEW)
│   │   │   ├── StreakBadge.js (NEW)
│   │   │   └── ThemeToggle.js (NEW)
│   │   └── pages/
│   │       └── dashboard.js (updated)
│   └── index.html (theme toggle added)
└── IMPLEMENTATION_PLAN.md (this file)
```

---

## Notes
- All changes are production-ready and maintainable
- No placeholder implementations
- Database migrations handled gracefully
- Backward compatible with existing data
- Mobile-first responsive design
