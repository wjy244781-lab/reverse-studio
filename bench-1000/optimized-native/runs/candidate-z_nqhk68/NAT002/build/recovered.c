#include "recovered.h"
static int sub_180001000(int *a0, int a1, int a2, unsigned int a3);

int occurrences(long long a0, unsigned int a1, unsigned int a2)
{
  long long v0;
  *((unsigned int *) (&v0)) = sub_180001000(a0, a1, a2, 1);
  return ((unsigned int) v0) - sub_180001000(a0, a1, a2, 0, v0);
}


static int sub_180001000(int *a0, int a1, int a2, unsigned int a3)
{
  int i;
  int v1;
  int v2;
  i = 0;
  v2 = a1;
  while (i < v2)
  {
    v1 = i + (((int) ((unsigned int) (((v2 - i) & 0xffffffff) - ((v2 - i) >> 31)))) >> 1);
    if ((a0[v1] < a2) || (a3 && (a0[v1] == a2)))
      i = v1 + 1;
    else
      v2 = v1;
  }

  return i;
}

