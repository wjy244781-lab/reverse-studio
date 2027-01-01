#include "recovered.h"

unsigned int monthDays(unsigned int a0, int a1)
{
  unsigned int v1;
  switch (a1)
  {
    case 1:

    case 3:

    case 5:

    case 7:

    case 8:

    case 10:

    case 12:
      return 31;

    case 2:
      v1 = a0 & 0x80000003;
      if (((int) (a0 & 0x80000003)) < 0)
      v1 = ((v1 - 1) | 0xfffffffc) + 1;
      if (v1)
    {
      return 28;
    }
    else
      if (a0 != ((((int) ((((long long) ((int) 1374389535)) * ((long long) ((int) a0))) >> 37)) + (((unsigned int) ((int) ((((long long) ((int) 1374389535)) * ((long long) ((int) a0))) >> 37))) >> 31)) * 100))
    {
      return 29;
    }
    else
      if (a0 == ((((int) ((((long long) ((int) 1374389535)) * ((long long) ((int) a0))) >> 39)) + (((unsigned int) ((int) ((((long long) ((int) 1374389535)) * ((long long) ((int) a0))) >> 39))) >> 31)) * 400))
    {
      return 29;
    }
    else
    {
      return 28;
    }

    case 4:

    case 6:

    case 9:

    case 11:
      return 30;

    default:
      return 0xffffffff;

  }

}

