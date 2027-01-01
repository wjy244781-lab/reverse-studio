import sys
n = int(sys.argv[1])
k = abs(n) + 1
import asyncio

async def series():
    for j in range(k):
        yield j
    return

async def main():
    return [i async for i in series()]
result = asyncio.run(main())
print(result)
