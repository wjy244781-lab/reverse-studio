#include "recovered.h"

unsigned int interpolate(unsigned int *a0, int a1, unsigned int a2)
{
  int v1;
  unsigned int v2;
  int v3;
  if (!a1)
  {
    return 0xffffffff;
  }
  else
    if (((int) a2) <= 0)
  {
    return *a0;
  }
  else
  {
    v1 = a2 / 100;
    if (v1 < (a1 - 1))
    {
      v2 = a2 - (v1 * 100);
      v3 = (a0[v1] * ((unsigned int) (100 - v2))) + (a0[1 + v1] * v2);
      return (((unsigned int) ((int) ((((long long) ((int) 1374389535)) * ((long long) ((int) ((a0[v1] * ((unsigned int) (100 - v2))) + (a0[1 + v1] * v2))))) >> 37))) >> 31) + ((int) ((((long long) ((int) 1374389535)) * ((long long) ((int) v3))) >> 37));
    }
    return *((int *) (((char *) (&a0[a1])) - 4));
  }
}

