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
    uint32_t member_0[32];
    union {
        int32_t member_80_signed;
        uint32_t member_80_unsigned;
    };
    uint32_t member_84;
} RecoveredLayout1;

RECOVERED_ASSERT(offsetof(RecoveredLayout1, member_0) == 0, "member member_0");
RECOVERED_ASSERT(offsetof(RecoveredLayout1, member_80_signed) == 128, "member member_80_signed");
RECOVERED_ASSERT(offsetof(RecoveredLayout1, member_80_unsigned) == 128, "member member_80_unsigned");
RECOVERED_ASSERT(offsetof(RecoveredLayout1, member_84) == 132, "member member_84");

unsigned int enqueue(RecoveredLayout1 *a0, unsigned int a1);
unsigned int dequeue(RecoveredLayout1 *a0, unsigned int *a1);

#undef RECOVERED_ASSERT
#ifdef __cplusplus
}
#endif
#endif
