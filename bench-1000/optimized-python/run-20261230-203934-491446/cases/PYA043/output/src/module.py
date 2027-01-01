import sys
n = int(sys.argv[1])
import struct
raw = struct.pack('<hi', -7, n * 12345)
result = (raw.hex(), struct.unpack('<hi', raw))
print(result)
