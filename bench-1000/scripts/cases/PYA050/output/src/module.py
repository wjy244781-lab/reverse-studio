import sys
n = int(sys.argv[1])
from xml.etree.ElementTree import fromstring
root = fromstring("<cart><item qty='" + str(n) + "'/></cart>")
result = int(root.find('item').get('qty')) * 3
print(result)
