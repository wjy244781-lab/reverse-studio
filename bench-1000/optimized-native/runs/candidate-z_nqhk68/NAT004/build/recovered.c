#include "recovered.h"

unsigned int workload(RecoveredLayout1 *a0)
{
  unsigned int v1;
  unsigned int v2;
  if (!a0)
    return 0;
  v1 = workload(a0->member_8);
  v2 = workload(a0->member_10);
  return ((a0->member_0 * a0->member_4) + v2) + v1;
}

