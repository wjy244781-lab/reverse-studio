#include "recovered.h"

unsigned int enqueue(RecoveredLayout1 *a0, unsigned int a1)
{
  uint64_t idx;
  unsigned int v2;
  unsigned int v3;
  idx = a0->member_84;
  v2 = ((unsigned int) idx) + 1;
  v3 = v2 & 0x8000001f;
  if (((int) (v2 & 0x8000001f)) < 0)
    v3 = ((v3 - 1) | 0xffffffe0) + 1;
  if (v3 != a0->member_80_unsigned)
  {
    a0->member_0[idx] = a1;
    a0->member_84 = v3;
    return 1;
  }
  return 0;
}


unsigned int dequeue(RecoveredLayout1 *a0, unsigned int *a1)
{
  uint64_t idx;
  unsigned int v2;
  unsigned int v3;
  idx = a0->member_80_signed;
  if (((unsigned int) idx) == a0->member_84)
    return 0;
  *a1 = a0->member_0[idx];
  v2 = a0->member_80_signed + 1;
  v3 = v2 & 0x8000001f;
  if (((int) (v2 & 0x8000001f)) < 0)
    v3 = ((v3 - 1) | 0xffffffe0) + 1;
  a0->member_80_signed = v3;
  return 1;
}

