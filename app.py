from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
import sqlite3
import subprocess
import tempfile
import os
import json

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes
DB_NAME = "learning.db"


# ================= DATABASE =================
def get_db():
    conn = sqlite3.connect(DB_NAME)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_db()
    cur = conn.cursor()

    cur.execute("""
        CREATE TABLE IF NOT EXISTS quiz_results (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            score INTEGER,
            total INTEGER,
            difficulty TEXT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    """)

    cur.execute("""
        CREATE TABLE IF NOT EXISTS coding_results (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            question_id INTEGER,
            difficulty TEXT,
            passed INTEGER,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    """)

    cur.execute("""
        CREATE TABLE IF NOT EXISTS skills (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT UNIQUE,
            description TEXT,
            category TEXT
        )
    """)

    cur.execute("""
        CREATE TABLE IF NOT EXISTS skill_requirements (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            skill_id INTEGER,
            required_skill_id INTEGER,
            min_mastery INTEGER,
            FOREIGN KEY(skill_id) REFERENCES skills(id),
            FOREIGN KEY(required_skill_id) REFERENCES skills(id)
        )
    """)

    cur.execute("""
        CREATE TABLE IF NOT EXISTS user_skills (
            skill_id INTEGER PRIMARY KEY,
            mastery_percent INTEGER DEFAULT 0,
            xp INTEGER DEFAULT 0,
            attempts INTEGER DEFAULT 0,
            correct_attempts INTEGER DEFAULT 0,
            last_attempts TEXT, -- Store last 5 as JSON string [1,0,1,1,0]
            FOREIGN KEY(skill_id) REFERENCES skills(id)
        )
    """)
    
    # NEW: Skill activity tracking table
    cur.execute("""
        CREATE TABLE IF NOT EXISTS skill_activity (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            skill_id INTEGER,
            activity_type TEXT,
            question_id INTEGER,
            correct INTEGER,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(skill_id) REFERENCES skills(id)
        )
    """)
    
    # NEW: User daily activity tracking
    cur.execute("""
        CREATE TABLE IF NOT EXISTS user_activity (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            activity_date DATE UNIQUE,
            quiz_count INTEGER DEFAULT 0,
            coding_count INTEGER DEFAULT 0
        )
    """)
    
    # NEW: Streak data
    cur.execute("""
        CREATE TABLE IF NOT EXISTS streak_data (
            id INTEGER PRIMARY KEY CHECK (id = 1),
            current_streak INTEGER DEFAULT 0,
            longest_streak INTEGER DEFAULT 0,
            last_activity_date DATE
        )
    """)
    
    # Initialize streak data if not exists
    cur.execute("INSERT OR IGNORE INTO streak_data (id, current_streak, longest_streak) VALUES (1, 0, 0)")
    
    # Initialize basic skills if they don't exist
    basic_skills = [
        ("Loops", "Mastery of for and while loops", "Logic"),
        ("Recursion", "Understanding self-referential functions", "Logic"),
        ("Conditionals", "Mastery of if/else and boolean logic", "Logic"),
        ("Data Structures", "Understanding lists, sets, and dicts", "Advanced"),
        ("Time Complexity", "Understanding O(n) notation", "Advanced"),
        ("OOP", "Object-Oriented Programming principles", "Advanced"),
        ("Memory Management", "Understanding heap and stack", "Architecture"),
        ("Debugging", "Ability to find and fix errors", "Logic")
    ]
    
    for s in basic_skills:
        cur.execute("INSERT OR IGNORE INTO skills (name, description, category) VALUES (?, ?, ?)", s)

    # Add requirements
    requirements = [
        ("Recursion", "Conditionals", 60),
        ("Recursion", "Loops", 50),
        ("OOP", "Data Structures", 60),
        ("Time Complexity", "Loops", 60),
        ("Memory Management", "Data Structures", 70)
    ]
    
    for skill_name, req_name, mastery in requirements:
        cur.execute("""
            INSERT OR IGNORE INTO skill_requirements (skill_id, required_skill_id, min_mastery)
            SELECT s1.id, s2.id, ?
            FROM skills s1, skills s2
            WHERE s1.name = ? AND s2.name = ?
        """, (mastery, skill_name, req_name))

    conn.commit()
    conn.close()




# ================= LOAD DATA =================
def load_quiz_questions():
    with open("dataset/quiz_questions.json", "r") as f:
        return json.load(f)


def load_coding_questions():
    with open("coding_engine/questions.json", "r") as f:
        data = json.load(f)

    levels = {"Easy": [], "Medium": [], "Hard": []}
    for q in data:
        levels[q["difficulty"]].append(q)
    return levels


# ================= HELPERS =================
def normalize_level(level):
    """Convert easy/medium/hard → Easy/Medium/Hard"""
    if not level:
        return "Easy"
    return level.capitalize()


# ================= DASHBOARD =================
def get_stats():
    conn = get_db()
    cur = conn.cursor()

    cur.execute("SELECT COUNT(*) FROM quiz_results")
    total_quiz = cur.fetchone()[0]

    cur.execute("SELECT COUNT(*) FROM coding_results")
    total_coding = cur.fetchone()[0]

    cur.execute("SELECT COUNT(*) FROM coding_results WHERE passed=1")
    passed = cur.fetchone()[0]

    accuracy = int((passed / total_coding) * 100) if total_coding else 0
    xp = total_quiz * 10 + passed * 15

    level = "Beginner"
    if xp >= 250:
        level = "Advanced"
    elif xp >= 100:
        level = "Intermediate"

    # Badges
    badges = []
    
    cur.execute("""
        SELECT s.name, us.mastery_percent 
        FROM skills s 
        JOIN user_skills us ON s.id = us.skill_id
    """)
    skill_mastery = {r["name"]: r["mastery_percent"] for r in cur.fetchall()}
    
    if skill_mastery.get("Loops", 0) >= 90:
        badges.append({"name": "Loop Ninja", "icon": "rotate-cw", "desc": "Mastered loops with 90% accuracy"})
    if skill_mastery.get("Recursion", 0) >= 50:
        badges.append({"name": "Recursion Survivor", "icon": "repeat", "desc": "Survived the recursive depths"})
    if total_coding >= 10:
        badges.append({"name": "Problem Solver", "icon": "check-circle", "desc": "Solved 10+ coding problems"})
    if accuracy >= 80 and total_coding >= 5:
        badges.append({"name": "Code Architect", "icon": "layout", "desc": "Wrote high-quality clean code"})

    conn.close()

    return {
        "total_quiz": total_quiz,
        "total_coding": total_coding,
        "accuracy": accuracy,
        "xp": xp,
        "level": level,
        "badges": badges
    }



# ================= SKILL PROGRESSION =================
def get_skill_id(name):
    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT id FROM skills WHERE name = ?", (name,))
    row = cur.fetchone()
    conn.close()
    return row[0] if row else None


def update_skill_progress(skill_names, passed):
    conn = get_db()
    cur = conn.cursor()
    
    for name in skill_names:
        skill_id = get_skill_id(name)
        if not skill_id:
            continue
            
        cur.execute("SELECT mastery_percent, xp, attempts, correct_attempts, last_attempts FROM user_skills WHERE skill_id = ?", (skill_id,))
        row = cur.fetchone()
        
        if not row:
            # Initialize user skill record
            cur.execute("INSERT INTO user_skills (skill_id, mastery_percent, xp, attempts, correct_attempts, last_attempts) VALUES (?, 0, 0, 0, 0, ?)", 
                        (skill_id, json.dumps([])))
            row = (0, 0, 0, 0, "[]")
            
        mastery, xp, attempts, correct, last_attempts_str = row
        last_attempts = json.loads(last_attempts_str)
        
        # Update attempts
        attempts += 1
        if passed:
            correct += 1
            xp += 10
            # mastery logic: +5% for correct, max 100
            mastery = min(100, mastery + 5)
        else:
            # mastery logic: -2% for wrong, min 0
            mastery = max(0, mastery - 2)
            
        # Update last 5 attempts
        last_attempts.append(1 if passed else 0)
        if len(last_attempts) > 5:
            last_attempts.pop(0)
            
        cur.execute("""
            UPDATE user_skills 
            SET mastery_percent = ?, xp = ?, attempts = ?, correct_attempts = ?, last_attempts = ? 
            WHERE skill_id = ?
        """, (mastery, xp, attempts, correct, json.dumps(last_attempts), skill_id))
        
    conn.commit()
    conn.close()


def check_skill_unlocked(skill_name):
    # Rule-based lock check
    # In a real app, this would check skill_requirements table
    # For now, let's hardcode some interesting rules
    conn = get_db()
    cur = conn.cursor()
    
    # Get skill requirement
    cur.execute("""
        SELECT s2.name, sr.min_mastery 
        FROM skill_requirements sr 
        JOIN skills s1 ON sr.skill_id = s1.id 
        JOIN skills s2 ON sr.required_skill_id = s2.id 
        WHERE s1.name = ?
    """, (skill_name,))
    reqs = cur.fetchall()
    
    for req_name, min_mastery in reqs:
        cur.execute("""
            SELECT mastery_percent FROM user_skills us 
            JOIN skills s ON us.skill_id = s.id 
            WHERE s.name = ?
        """, (req_name,))
        row = cur.fetchone()
        if not row or row[0] < min_mastery:
            conn.close()
            return False, f"Requires {req_name} ≥ {min_mastery}%"
            
    conn.close()
    return True, ""



@app.route("/api/skills/mastery", methods=["GET"])
def api_get_skill_mastery():
    conn = get_db()
    cur = conn.cursor()
    cur.execute("""
        SELECT s.name, s.description, s.category, us.mastery_percent, us.xp, us.last_attempts, us.attempts, us.correct_attempts
        FROM skills s
        LEFT JOIN user_skills us ON s.id = us.skill_id
    """)
    rows = cur.fetchall()
    conn.close()
    
    results = []
    for r in rows:
        last_attempts = json.loads(r["last_attempts"]) if r["last_attempts"] else []
        accuracy = int(sum(last_attempts) / len(last_attempts) * 100) if last_attempts else 0
        
        # Determine proficiency level
        mastery = r["mastery_percent"] or 0
        if mastery >= 70:
            proficiency = "Advanced"
        elif mastery >= 40:
            proficiency = "Intermediate"
        else:
            proficiency = "Beginner"
        
        is_weak = len(last_attempts) >= 3 and accuracy < 40
        
        unlocked, lock_msg = check_skill_unlocked(r["name"])
        
        results.append({
            "name": r["name"],
            "description": r["description"],
            "category": r["category"],
            "mastery": mastery,
            "proficiency": proficiency,
            "progress": mastery,
            "xp": r["xp"] or 0,
            "total_attempts": r["attempts"] or 0,
            "correct_attempts": r["correct_attempts"] or 0,
            "accuracy": accuracy,
            "is_weak": is_weak,
            "unlocked": unlocked,
            "lock_message": lock_msg,
            "last_performance": last_attempts
        })
        
    return jsonify(results)


# ================= STREAK SYSTEM =================
from datetime import datetime, date, timedelta

def update_streak():
    """Update streak based on current activity"""
    conn = get_db()
    cur = conn.cursor()
    
    today = date.today()
    
    # Get current streak data
    cur.execute("SELECT current_streak, longest_streak, last_activity_date FROM streak_data WHERE id = 1")
    row = cur.fetchone()
    
    if not row:
        # Initialize if doesn't exist
        cur.execute("INSERT INTO streak_data (id, current_streak, longest_streak, last_activity_date) VALUES (1, 1, 1, ?)", (today,))
        conn.commit()
        conn.close()
        return
    
    current_streak, longest_streak, last_activity_str = row
    
    # Parse last activity date
    if last_activity_str:
        last_activity = datetime.strptime(last_activity_str, "%Y-%m-%d").date()
    else:
        last_activity = None
    
    # Calculate streak
    if last_activity == today:
        # Already counted today
        pass
    elif last_activity == today - timedelta(days=1):
        # Consecutive day
        current_streak += 1
        longest_streak = max(longest_streak, current_streak)
        cur.execute("UPDATE streak_data SET current_streak = ?, longest_streak = ?, last_activity_date = ? WHERE id = 1",
                   (current_streak, longest_streak, today))
    elif not last_activity or (today - last_activity).days > 1:
        # Streak broken, reset to 1
        current_streak = 1
        cur.execute("UPDATE streak_data SET current_streak = ?, last_activity_date = ? WHERE id = 1",
                   (current_streak, today))
    
    # Update daily activity
    cur.execute("INSERT OR IGNORE INTO user_activity (activity_date, quiz_count, coding_count) VALUES (?, 0, 0)", (today,))
    
    conn.commit()
    conn.close()


def record_activity(activity_type):
    """Record quiz or coding activity"""
    conn = get_db()
    cur = conn.cursor()
    
    today = date.today()
    
    if activity_type == "quiz":
        cur.execute("UPDATE user_activity SET quiz_count = quiz_count + 1 WHERE activity_date = ?", (today,))
    elif activity_type == "coding":
        cur.execute("UPDATE user_activity SET coding_count = coding_count + 1 WHERE activity_date = ?", (today,))
    
    if cur.rowcount == 0:
        # No record for today, create one
        quiz_count = 1 if activity_type == "quiz" else 0
        coding_count = 1 if activity_type == "coding" else 0
        cur.execute("INSERT INTO user_activity (activity_date, quiz_count, coding_count) VALUES (?, ?, ?)",
                   (today, quiz_count, coding_count))
    
    conn.commit()
    conn.close()


@app.route("/api/streak/current", methods=["GET"])
def api_get_streak():
    """Get current streak information"""
    conn = get_db()
    cur = conn.cursor()
    
    cur.execute("SELECT current_streak, longest_streak, last_activity_date FROM streak_data WHERE id = 1")
    row = cur.fetchone()
    
    if not row:
        conn.close()
        return jsonify({
            "current_streak": 0,
            "longest_streak": 0,
            "last_activity": None,
            "is_active_today": False
        })
    
    current_streak, longest_streak, last_activity_str = row
    
    today = date.today()
    is_active_today = last_activity_str == str(today) if last_activity_str else False
    
    conn.close()
    
    return jsonify({
        "current_streak": current_streak or 0,
        "longest_streak": longest_streak or 0,
        "last_activity": last_activity_str,
        "is_active_today": is_active_today
    })


# ================= SMART RECOMMENDATIONS =================
@app.route("/api/recommendations", methods=["GET"])
def api_get_recommendations():
    """Get personalized practice recommendations based on weak skills"""
    conn = get_db()
    cur = conn.cursor()
    
    # Get all user skills with performance data
    cur.execute("""
        SELECT s.id, s.name, us.mastery_percent, us.attempts, us.correct_attempts, us.last_attempts
        FROM skills s
        LEFT JOIN user_skills us ON s.id = us.skill_id
        WHERE us.attempts >= 3
    """)
    skills = cur.fetchall()
    
    recommendations = []
    
    for skill in skills:
        skill_id, skill_name, mastery, attempts, correct, last_attempts_str = skill
        
        if not last_attempts_str:
            continue
            
        last_attempts = json.loads(last_attempts_str)
        accuracy = int(sum(last_attempts) / len(last_attempts) * 100) if last_attempts else 0
        
        # Identify weak skills (accuracy < 50% with at least 3 attempts)
        if accuracy < 50 and len(last_attempts) >= 3:
            # Determine recommended difficulty
            if mastery < 30:
                quiz_difficulty = "easy"
            elif mastery < 60:
                quiz_difficulty = "medium"
            else:
                quiz_difficulty = "hard"
            
            # Find relevant coding problems
            cur.execute("""
                SELECT id, title, difficulty, description
                FROM (
                    SELECT id, title, difficulty, description, skills
                    FROM (
                        SELECT 
                            json_extract(value, '$') as problem
                        FROM json_each(
                            (SELECT json_group_array(json_object(
                                'id', id,
                                'title', title,
                                'difficulty', difficulty,
                                'description', description,
                                'skills', skills
                            )) FROM (
                                SELECT * FROM coding_questions LIMIT 0
                            ))
                        )
                    )
                )
                WHERE skills LIKE ?
                LIMIT 3
            """, (f'%{skill_name}%',))
            
            # Fallback: get problems from JSON file
            coding_questions = load_coding_questions()
            relevant_problems = []
            
            for difficulty_level in ["Easy", "Medium", "Hard"]:
                for problem in coding_questions.get(difficulty_level, []):
                    if skill_name in problem.get("skills", []):
                        relevant_problems.append({
                            "id": problem["id"],
                            "title": problem["title"],
                            "difficulty": problem["difficulty"]
                        })
                        if len(relevant_problems) >= 3:
                            break
                if len(relevant_problems) >= 3:
                    break
            
            recommendations.append({
                "skill": skill_name,
                "reason": f"Accuracy in {skill_name} is {accuracy}% - needs improvement",
                "quiz_difficulty": quiz_difficulty,
                "coding_problems": relevant_problems[:3],
                "current_mastery": mastery or 0,
                "attempts": attempts
            })
    
    conn.close()
    
    # Sort by lowest accuracy first
    recommendations.sort(key=lambda x: x["current_mastery"])
    
    return jsonify({
        "recommendations": recommendations[:5]  # Top 5 recommendations
    })



# ================= HOME =================
@app.route("/")
def home():
    return render_template("home.html", stats=get_stats())


# ================= QUIZ =================
@app.route("/quiz/select")
def quiz_select():
    return render_template("select_difficulty.html")


@app.route("/quiz")
def quiz():
    level = request.args.get("level", "easy")
    questions = load_quiz_questions()[level]
    return render_template("quiz.html", questions=questions, level=level)


@app.route("/submit_quiz", methods=["POST"])
def submit_quiz():
    level = request.form["level"]
    questions = load_quiz_questions()[level]

    score = 0
    review = []

    for q in questions:
        ua = request.form.get(str(q["id"]))
        correct = ua == q["answer"]
        score += correct

        review.append({
            "question": q["question"],
            "user_answer": ua,
            "correct_answer": q["answer"],
            "is_correct": correct
        })

    conn = get_db()
    conn.execute(
        "INSERT INTO quiz_results (score, total, difficulty) VALUES (?, ?, ?)",
        (score, len(questions), level)
    )
    conn.commit()
    conn.close()

    return render_template(
        "quiz_result.html",
        score=score,
        total=len(questions),
        percentage=int((score / len(questions)) * 100),
        review=review,
        level=level
    )


# ================= API ENDPOINTS FOR FRONTEND =================
@app.route("/api/quiz/questions", methods=["GET"])
def api_get_quiz_questions():
    """API endpoint to get quiz questions by difficulty"""
    difficulty = request.args.get("difficulty", "easy").lower()
    
    if difficulty not in ["easy", "medium", "hard"]:
        return jsonify({"error": "Invalid difficulty level"}), 400
    
    # Check if this difficulty is locked (simplified: hard requires some skills)
    if difficulty == "hard":
        unlocked, msg = check_skill_unlocked("Recursion") # Recursion as proxy for hard
        if not unlocked:
            return jsonify({"error": f"Difficulty Locked: {msg}", "locked": True}), 403
            
    questions = load_quiz_questions()[difficulty]

    
    # Transform questions to match frontend expected format
    formatted_questions = []
    for q in questions:
        formatted_questions.append({
            "id": q["id"],
            "question": q["question"],
            "options": q["options"],
            "answer": q["answer"],
            "topic": q.get("topic", "General")
        })
    
    return jsonify(formatted_questions)


@app.route("/api/quiz/submit", methods=["POST"])
def api_submit_quiz():
    """API endpoint to submit quiz answers"""
    data = request.get_json()
    
    if not data or "answers" not in data or "difficulty" not in data:
        return jsonify({"error": "Missing required fields"}), 400
    
    difficulty = data["difficulty"].lower()
    user_answers = data["answers"]  # Expected format: {question_id: answer}
    
    questions = load_quiz_questions()[difficulty]
    
    score = 0
    results = []
    
    for q in questions:
        qid = str(q["id"])
        user_answer = user_answers.get(qid, "")
        correct = user_answer == q["answer"]
        
        if correct:
            score += 1
        
        # Update skill progress
        update_skill_progress(q.get("skills", []), correct)
        
        results.append({
            "question_id": q["id"],
            "question": q["question"],
            "user_answer": user_answer,
            "correct_answer": q["answer"],
            "is_correct": correct,
            "topic": q.get("topic", "General")
        })
    
    total = len(questions)
    percentage = int((score / total) * 100) if total > 0 else 0
    
    # Save to database
    conn = get_db()
    conn.execute(
        "INSERT INTO quiz_results (score, total, difficulty) VALUES (?, ?, ?)",
        (score, total, difficulty)
    )
    conn.commit()
    conn.close()
    
    # Update streak and record activity
    update_streak()
    record_activity("quiz")
    
    return jsonify({
        "score": score,
        "total": total,
        "percentage": percentage,
        "results": results
    })



@app.route("/api/dashboard/stats", methods=["GET"])
def api_dashboard_stats():
    """API endpoint for dashboard statistics"""
    return jsonify(get_stats())


@app.route("/api/progress", methods=["GET"])
def api_get_progress():
    """API endpoint to get learning progress by difficulty"""
    conn = get_db()
    cur = conn.cursor()
    
    # Get quiz progress
    cur.execute("SELECT difficulty, COUNT(*) FROM quiz_results GROUP BY difficulty")
    quiz_results = {row[0].lower(): row[1] for row in cur.fetchall()}
    
    # Get coding progress
    cur.execute("SELECT difficulty, COUNT(*) FROM coding_results WHERE passed = 1 GROUP BY difficulty")
    coding_results = {row[0].lower(): row[1] for row in cur.fetchall()}
    
    conn.close()
    
    # Total counts available (from questions files)
    all_quiz = load_quiz_questions()
    all_coding = load_coding_questions()
    
    progress = {}
    for diff in ["easy", "medium", "hard"]:
        completed = quiz_results.get(diff, 0) + coding_results.get(diff, 0)
        total = len(all_quiz.get(diff, [])) + len(all_coding.get(diff.capitalize(), []))
        progress[diff] = {
            "completed": completed,
            "total": total if total > 0 else 10 # Default to 10 if no questions
        }
        
    return jsonify(progress)


# ================= API ENDPOINTS FOR CODING =================
@app.route("/api/coding/problems", methods=["GET"])
def api_get_coding_problems():
    """API endpoint to get coding problems by difficulty"""
    difficulty = request.args.get("difficulty", "").capitalize()
    
    all_questions = load_coding_questions()
    
    if difficulty and difficulty in all_questions:
        # Return questions for specific difficulty
        problems = all_questions[difficulty]
    elif difficulty:
        return jsonify({"error": "Invalid difficulty level"}), 400
    else:
        # Return all questions
        problems = []
        for level in ["Easy", "Medium", "Hard"]:
            problems.extend(all_questions.get(level, []))
            
    # Mark locked problems
    for p in problems:
        p["locked"] = False
        p["lock_message"] = ""
        for skill in p.get("skills", []):
            unlocked, msg = check_skill_unlocked(skill)
            if not unlocked:
                p["locked"] = True
                p["lock_message"] = msg
                break
                
    return jsonify(problems)



@app.route("/api/coding/problems/<int:problem_id>", methods=["GET"])
def api_get_coding_problem(problem_id):
    """API endpoint to get a specific coding problem by ID"""
    all_questions = load_coding_questions()
    
    # Search through all difficulty levels
    for level in ["Easy", "Medium", "Hard"]:
        for question in all_questions.get(level, []):
            if question["id"] == problem_id:
                return jsonify(question)
    
    return jsonify({"error": "Problem not found"}), 404


def normalize_output(text):
    """Normalizes output for comparison by stripping whitespace and standardizing newlines"""
    if not text:
        return ""
    # Convert to string if not already
    text = str(text)
    # Standardize newlines
    text = text.replace('\r\n', '\n').strip()
    # Remove trailing whitespace from each line
    lines = [line.rstrip() for line in text.split('\n')]
    return '\n'.join(lines)


@app.route("/api/coding/execute", methods=["POST"])
def api_execute_code():
    """API endpoint to execute code (run test)"""
    data = request.get_json()
    
    if not data or "problemId" not in data or "code" not in data:
        return jsonify({"error": "Missing required fields"}), 400
    
    problem_id = data["problemId"]
    code = data["code"]
    language = data.get("language", "python").lower()
    
    # Find the problem
    all_questions = load_coding_questions()
    problem = None
    for level in ["Easy", "Medium", "Hard"]:
        for q in all_questions.get(level, []):
            if q["id"] == problem_id:
                problem = q
                break
        if problem:
            break
    
    if not problem:
        return jsonify({"error": "Problem not found"}), 404
    
    # Run only visible test cases for execution
    results = []
    for tc in problem.get("test_cases", []):
        try:
            output = run_code(language, code, tc["input"])
            # Use normalized comparison
            passed = normalize_output(output) == normalize_output(tc["output"])
        except Exception as e:
            output = f"Runtime Error: {str(e)}"
            passed = False
        
        results.append({
            "input": tc["input"],
            "expected": tc["output"],
            "output": output,
            "passed": passed
        })
    
    return jsonify({"results": results})


@app.route("/api/coding/submit", methods=["POST"])
def api_submit_code():
    """API endpoint to submit code solution"""
    data = request.get_json()
    
    if not data or "problemId" not in data or "code" not in data:
        return jsonify({"error": "Missing required fields"}), 400
    
    problem_id = data["problemId"]
    code = data["code"]
    language = data.get("language", "python").lower()
    
    # Find the problem
    all_questions = load_coding_questions()
    problem = None
    difficulty = None
    for level in ["Easy", "Medium", "Hard"]:
        for q in all_questions.get(level, []):
            if q["id"] == problem_id:
                problem = q
                difficulty = level
                break
        if problem:
            break
    
    if not problem:
        return jsonify({"error": "Problem not found"}), 404
    
    # Run all test cases (visible + hidden)
    all_tests = problem.get("test_cases", []) + problem.get("hidden_test_cases", [])
    results = []
    passed_count = 0
    
    # Check required constructs if any
    constructs_passed = True
    missing_constructs = []
    if "required_constructs" in problem:
        for construct in problem["required_constructs"]:
            if construct not in code:
                constructs_passed = False
                missing_constructs.append(construct)
    
    for tc in all_tests:
        try:
            output = run_code(language, code, tc["input"])
            # Use normalized comparison
            passed = normalize_output(output) == normalize_output(tc["output"])
            
            # If constructs failed, mark as failed even if output is correct
            if not constructs_passed:
                passed = False
                output = f"Error: Missing required constructs: {', '.join(missing_constructs)}"
            
            if passed:
                passed_count += 1

        except Exception as e:
            output = f"Runtime Error: {str(e)}"
            passed = False
        
        results.append({
            "input": tc["input"],
            "expected": tc["output"],
            "output": output,
            "passed": passed
        })
    
    total_tests = len(all_tests)
    all_passed = passed_count == total_tests
    
    # Save to database
    conn = get_db()
    conn.execute(
        "INSERT INTO coding_results (question_id, difficulty, passed) VALUES (?, ?, ?)",
        (problem_id, difficulty, int(all_passed))
    )
    conn.commit()
    conn.close()
    
    # Update skill progress
    update_skill_progress(problem.get("skills", []), all_passed)
    
    # Update streak and record activity
    update_streak()
    record_activity("coding")
    
    return jsonify({
        "passed": all_passed,
        "passedCount": passed_count,
        "totalTests": total_tests,
        "results": results
    })



@app.route("/api/coding/hint", methods=["POST"])
def api_get_hint():
    """API endpoint to get hints for a problem"""
    data = request.get_json()
    
    if not data or "problemId" not in data:
        return jsonify({"error": "Missing problemId"}), 400
    
    problem_id = data["problemId"]
    
    # Find the problem
    all_questions = load_coding_questions()
    for level in ["Easy", "Medium", "Hard"]:
        for q in all_questions.get(level, []):
            if q["id"] == problem_id:
                return jsonify({"hints": q.get("hints", [])})
    
    return jsonify({"error": "Problem not found"}), 404



# ================= CODING =================
@app.route("/coding/select")
def coding_select():
    return render_template("select_coding.html")


@app.route("/coding")
def coding_list():
    level_raw = request.args.get("level", "Easy")
    level = normalize_level(level_raw)

    all_questions = load_coding_questions()

    if level not in all_questions:
        return "Invalid difficulty level", 400

    return render_template(
        "coding_list.html",
        questions=all_questions[level],
        level=level
    )


@app.route("/coding/<int:qid>")
def coding_question(qid):
    level_raw = request.args.get("level", "Easy")
    level = normalize_level(level_raw)

    all_questions = load_coding_questions()

    if level not in all_questions:
        return "Invalid difficulty level", 400

    question = next(
        (q for q in all_questions[level] if q["id"] == qid),
        None
    )

    if not question:
        return "Question not found", 404

    return render_template(
        "coding.html",
        question=question,
        level=level
    )


# ================= HINT API =================
@app.route("/get_hint/<int:qid>")
def get_hint(qid):
    all_qs = sum(load_coding_questions().values(), [])
    q = next((x for x in all_qs if x["id"] == qid), None)
    return jsonify({"hints": q.get("hints", []) if q else []})


# ================= CODE EXECUTION =================
def run_code(language, code, inp):
    """
    Executes code in the specified language with the given input.
    Returns the output string.
    Raises Exception on compilation or runtime errors.
    """
    try:
        # Python
        if language == "python":
            with tempfile.NamedTemporaryFile(delete=False, suffix=".py") as f:
                f.write(code.encode())
                filepath = f.name
            
            try:
                res = subprocess.run(
                    ["python", filepath],
                    input=inp,
                    capture_output=True,
                    text=True,
                    timeout=3
                )
                if res.returncode != 0:
                     raise Exception(res.stderr)
                return res.stdout.strip()
            finally:
                if os.path.exists(filepath):
                    os.remove(filepath)

        # C
        elif language == "c":
            with tempfile.NamedTemporaryFile(delete=False, suffix=".c") as f:
                f.write(code.encode())
                src_path = f.name
                exe_path = src_path[:-2] + ".exe"
            
            try:
                # Compile
                compile_res = subprocess.run(
                    ["gcc", src_path, "-o", exe_path],
                    capture_output=True,
                    text=True
                )
                if compile_res.returncode != 0:
                    raise Exception(f"Compilation Error:\n{compile_res.stderr}")
                
                # Run
                res = subprocess.run(
                    [exe_path],
                    input=inp,
                    capture_output=True,
                    text=True,
                    timeout=3
                )
                if res.returncode != 0:
                     # For runtime errors in C, stderr might be useful or generic
                     err = res.stderr if res.stderr else "Runtime Error"
                     raise Exception(err)
                return res.stdout.strip()
            finally:
                if os.path.exists(src_path): os.remove(src_path)
                if os.path.exists(exe_path): os.remove(exe_path)

        # C++
        elif language == "cpp":
            with tempfile.NamedTemporaryFile(delete=False, suffix=".cpp") as f:
                f.write(code.encode())
                src_path = f.name
                exe_path = src_path[:-4] + ".exe"
            
            try:
                # Compile
                compile_res = subprocess.run(
                    ["g++", src_path, "-o", exe_path],
                    capture_output=True,
                    text=True
                )
                if compile_res.returncode != 0:
                    raise Exception(f"Compilation Error:\n{compile_res.stderr}")
                
                # Run
                res = subprocess.run(
                    [exe_path],
                    input=inp,
                    capture_output=True,
                    text=True,
                    timeout=3
                )
                if res.returncode != 0:
                     err = res.stderr if res.stderr else "Runtime Error"
                     raise Exception(err)
                return res.stdout.strip()
            finally:
                if os.path.exists(src_path): os.remove(src_path)
                if os.path.exists(exe_path): os.remove(exe_path)

        # Java
        elif language == "java":
            # Java requires class name to match file name. We'll parse the class name or force Main.
            # For simplicity, we assume the user invokes class "Solution" or we wrap it.
            # Let's enforce the user to use "public class Solution".
            # faster: use a specific temp dir
            temp_dir = tempfile.mkdtemp()
            src_path = os.path.join(temp_dir, "Solution.java")
            
            try:
                with open(src_path, "w") as f:
                    f.write(code)
                
                # Compile
                compile_res = subprocess.run(
                    ["javac", src_path],
                    capture_output=True,
                    text=True
                )
                if compile_res.returncode != 0:
                    raise Exception(f"Compilation Error:\n{compile_res.stderr}")
                
                # Run (classpath must be set to temp_dir)
                res = subprocess.run(
                    ["java", "-cp", temp_dir, "Solution"],
                    input=inp,
                    capture_output=True,
                    text=True,
                    timeout=3
                )
                if res.returncode != 0:
                     err = res.stderr if res.stderr else "Runtime Error"
                     raise Exception(err)
                return res.stdout.strip()
            finally:
                # Cleanup directory
                for file in os.listdir(temp_dir):
                    os.remove(os.path.join(temp_dir, file))
                os.rmdir(temp_dir)

        else:
            return "Language not supported"
            
    except subprocess.TimeoutExpired:
        return "Time Limit Exceeded"
    except Exception as e:
        return str(e)


@app.route("/submit_code/<int:qid>", methods=["POST"])
def submit_code(qid):
    level = normalize_level(request.form["level"])
    language = request.form["language"]
    code = request.form["code"]

    questions = load_coding_questions()[level]
    q = next(x for x in questions if x["id"] == qid)

    results = []
    passed = True

    all_tests = q["test_cases"] + q.get("hidden_test_cases", [])

    for tc in all_tests:
        try:
            if language == "python":
                out = run_python(code, tc["input"])
            else:
                out = "Only Python supported currently"

            ok = out == tc["output"]
        except:
            out = "Runtime Error"
            ok = False

        results.append({
            "input": tc["input"],
            "expected": tc["output"],
            "output": out,
            "ok": ok
        })

        passed &= ok

    conn = get_db()
    conn.execute(
        "INSERT INTO coding_results (question_id, difficulty, passed) VALUES (?, ?, ?)",
        (qid, level, int(passed))
    )
    conn.commit()
    conn.close()

    return render_template(
        "code_result.html",
        question=q,
        results=results,
        passed=passed,
        level=level
    )


# ================= START =================
if __name__ == "__main__":
    init_db()
    app.run(debug=True)
