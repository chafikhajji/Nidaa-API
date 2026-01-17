import asyncio
from app.services.prayer_times import fetch_prayer_times

async def main():
    print("Testing Aladhan API...")
    # Zitouna coords: 36.8169, 10.1708
    times = await fetch_prayer_times(36.8169, 10.1708)
    if times:
        print("Success!")
        print(times.model_dump())
    else:
        print("Failed to fetch times.")

if __name__ == "__main__":
    asyncio.run(main())
