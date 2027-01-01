/* Inferred Windows x64 C ABI. Check types against a known caller. */
#ifndef RECOVERED_LIBRARY_H
#define RECOVERED_LIBRARY_H
#include <stdint.h>
#include <stddef.h>
#ifdef __cplusplus
extern "C" {
#define RECOVERED_ASSERT static_assert
#else
#define RECOVERED_ASSERT _Static_assert
#endif

typedef struct RecoveredLayout1 {
    uint32_t member_0;
    uint32_t member_4;
    void * member_8;
    void * member_10;
} RecoveredLayout1;

RECOVERED_ASSERT(offsetof(RecoveredLayout1, member_0) == 0, "member member_0");
RECOVERED_ASSERT(offsetof(RecoveredLayout1, member_4) == 4, "member member_4");
RECOVERED_ASSERT(offsetof(RecoveredLayout1, member_8) == 8, "member member_8");
RECOVERED_ASSERT(offsetof(RecoveredLayout1, member_10) == 16, "member member_10");

unsigned int workload(RecoveredLayout1 *a0);

#undef RECOVERED_ASSERT
#ifdef __cplusplus
}
#endif
#endif
