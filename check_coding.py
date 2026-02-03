import json

with open('coding_engine/questions.json', 'r') as f:
    data = json.load(f)

easy = [q for q in data if q['difficulty'] == 'Easy']
medium = [q for q in data if q['difficulty'] == 'Medium']
hard = [q for q in data if q['difficulty'] == 'Hard']

print(f'Easy: {len(easy)} questions')
print(f'Medium: {len(medium)} questions')
print(f'Hard: {len(hard)} questions')
print(f'Total: {len(data)} questions')

print('\nEasy questions:')
for q in easy:
    print(f"  {q['id']}. {q['title']}")

print('\nMedium questions:')
for q in medium:
    print(f"  {q['id']}. {q['title']}")

print('\nHard questions:')
for q in hard:
    print(f"  {q['id']}. {q['title']}")
