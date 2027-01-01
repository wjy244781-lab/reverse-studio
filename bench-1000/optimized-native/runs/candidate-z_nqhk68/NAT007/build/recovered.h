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


void small(long long a0, unsigned int a1, unsigned short a2);
void large(long long a0, unsigned int a1, long long a2);

#undef RECOVERED_ASSERT
#ifdef __cplusplus
}
#endif
#endif
