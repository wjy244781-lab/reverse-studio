#include "recovered.h"

unsigned int price(int a0, int a1, unsigned int a2)
{
  unsigned int v1;
  unsigned int v2;
  if (a0 < 0)
  {
    return 0xffffffff;
  }
  else
    if (((unsigned int) (a1 - 1)) <= 79)
  {
    v1 = (a0 < 6) ? (0) : ((a0 < 18) ? (42) : ((60 <= a0) ? (53) : (80)));
    if (a2)
      v1 += 5;
    v2 = (a1 < 20) ? ((10 <= a1) ? (0x55) : (100)) : (75);
    return (((unsigned int) ((int) ((((long long) ((int) 1374389535)) * ((long long) ((int) (((a1 * v1) * v2) + 50)))) >> 37))) >> 31) + ((int) ((((long long) ((int) 1374389535)) * ((long long) ((int) (((a1 * v1) * v2) + 50)))) >> 37));
  }
  else
  {
    return 0xffffffff;
  }
}

