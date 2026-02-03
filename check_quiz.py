import json

with open('dataset/quiz_questions.json', 'r') as f:
    data = json.load(f)

print(f'Easy: {len(data["easy"])} questions')
print(f'Medium: {len(data["medium"])} questions')
print(f'Hard: {len(data["hard"])} questions')
print(f'Total: {len(data["easy"]) + len(data["medium"]) + len(data["hard"])} questions')
