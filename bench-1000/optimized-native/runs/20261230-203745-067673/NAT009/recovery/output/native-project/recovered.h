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


unsigned long long evaluate(void *a0, unsigned int *a1, int a2, unsigned long long a3);

#undef RECOVERED_ASSERT
#ifdef __cplusplus
}
#endif
#endif
