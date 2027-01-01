import sys
n = int(sys.argv[1])
import configparser
cfg = configparser.ConfigParser()
cfg.read_string('[app]\nlimit=' + str(n) + '\nenabled=yes')
result = (cfg.getint('app', 'limit'), cfg.getboolean('app', 'enabled'))
print(result)
