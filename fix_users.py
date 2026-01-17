import json
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["sha256_crypt"], deprecated="auto")
new_hash = pwd_context.hash("secret")

with open("data/users.json", "r") as f:
    users = json.load(f)

for u in users:
    u["password_hash"] = new_hash
    print(f"Updated {u['username']}")

with open("data/users.json", "w") as f:
    json.dump(users, f, indent=2)

print("Done saving users.json")
