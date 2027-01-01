#include "recovered.h"

unsigned int columns(char *a0)
{
  unsigned int v0;
  unsigned int iter;
  unsigned int v2;
  unsigned int v3;
  char *i;
  i = a0;
  v0 = 0;
  for (iter = 1; *i; i += 1)
  {
    v2 = v0;
    if (!v2)
    {
      if ((*i) == 0x22)
      {
        v0 = 1;
      }
      else
      {
        if ((*i) == 44)
          iter += 1;
      }
    }
    else
      if (v2 == 1)
    {
      if ((*i) == 0x22)
        v0 = 2;
    }
    else
      if (v2 == 2)
    {
      if ((*i) == 0x22)
      {
        v0 = 1;
      }
      else
        if ((*i) == 44)
      {
        iter += 1;
        v0 = 0;
      }
      else
      {
        return 0xffffffff;
      }
    }
  }

  v3 = (v0 == 1) ? (0xffffffff) : (iter);
  return v3;
}

