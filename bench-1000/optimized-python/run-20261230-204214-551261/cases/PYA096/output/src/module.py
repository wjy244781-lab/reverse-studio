import sys
n = int(sys.argv[1])
import asyncio

async def work(x):
    await asyncio.sleep(0)
    return x + 1
result = asyncio.run(work(n))
print(result)
