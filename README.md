# 🧠 AI-Powered Personalized Learning System

An intelligent learning platform designed to provide a personalized coding and technical learning experience.

The system combines **adaptive quizzes, coding practice, AI-assisted learning, and skill tracking** to help learners identify weaknesses and improve their technical skills through a structured learning workflow.

---

## 🚀 Features

### 🎯 Personalized Learning
- Personalized learning experience based on learner performance
- Adaptive difficulty levels
- Skill-based learning progression

### 📝 Adaptive Quiz System
- Practice technical questions through quizzes
- Difficulty-based question selection
- Track quiz performance and progress

### 💻 Coding Practice
- Interactive coding practice environment
- Write and test solutions directly within the platform
- Coding problems organized for structured practice

### 🤖 AI Learning Assistance
- AI-assisted explanations
- Help understand programming concepts
- Guidance while solving technical problems

### 📊 Skill Tracking
- Track learning progress
- Monitor performance across different skills
- Identify areas that need improvement

### 📚 Learning Dashboard
- Centralized view of learning activity
- Practice and performance information
- Supports a structured learning workflow

---

## 🏗️ Project Architecture

The project uses a web-based architecture with a Python backend and frontend components.

```text
                    ┌─────────────────────┐
                    │     Web Interface   │
                    │ HTML / CSS / JS      │
                    └──────────┬──────────┘
                               │
                               ▼
                    ┌─────────────────────┐
                    │    Flask Backend    │
                    │       app.py        │
                    └──────────┬──────────┘
                               │
             ┌─────────────────┼─────────────────┐
             ▼                 ▼                 ▼
       ┌───────────┐     ┌───────────┐     ┌───────────┐
       │  Database │     │ AI / Model│     │   Coding  │
       │           │     │ Components│     │   Engine   │
       └───────────┘     └───────────┘     └───────────┘
🛠️ Tech Stack
Frontend
HTML
CSS
JavaScript
Backend
Python
Flask
Database
Database integration using Python
AI / Machine Learning
Python-based AI/ML components
Machine learning models
Development Tools
Git
GitHub
npm
📁 Project Structure
PERSONALIZED_LEARNING_SYSTEM/
│
├── coding_engine/       # Coding practice functionality
├── dataset/             # Dataset and learning resources
├── model/               # AI / ML models
├── static/              # Static assets
├── templates/           # Web templates
├── css/                 # Stylesheets
├── js/                  # JavaScript files
│
├── app.py               # Flask application entry point
├── database.py          # Database functionality
├── package.json         # JavaScript dependencies
├── requirements.txt     # Python dependencies
└── README.md
⚙️ Getting Started
1. Clone the repository
git clone https://github.com/Ashwinashu-12/PERSONALIZED_LEARNING_SYSTEM.git
2. Navigate to the project
cd PERSONALIZED_LEARNING_SYSTEM
3. Create a virtual environment
python -m venv venv
4. Activate the virtual environment
Windows
venv\Scripts\activate
macOS / Linux
source venv/bin/activate
5. Install Python dependencies
pip install -r requirements.txt
6. Install JavaScript dependencies
npm install
7. Run the application
python app.py

Then open the local URL shown by Flask in your browser.

🎯 Project Goals

The main goal of this project is to make technical learning more interactive, personalized, and practice-oriented by combining:

Personalized learning
Adaptive assessments
Coding practice
AI assistance
Performance tracking
🔮 Future Improvements
More advanced learner profiling
Improved recommendation algorithms
Additional programming languages
More coding problems and assessments
Advanced learning analytics
Cloud deployment
Improved AI-powered feedback
👨‍💻 Author

Ashwin Kumar Bhandari

Computer Science Engineering
Cloud Computing

Interested in Full-Stack Development, Cloud Computing, AI/ML, and Software Engineering.
