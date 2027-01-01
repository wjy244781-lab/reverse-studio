import sys
n = int(sys.argv[1])
data = bytearray(b"order-000")
data[6:] = str(n).zfill(3).encode("ascii")
result = data.decode()
print(result)
