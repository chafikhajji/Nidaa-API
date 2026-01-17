from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

print(f"Hash for 'secret': {pwd_context.hash('secret')}")
