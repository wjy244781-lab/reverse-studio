/* 0x180001000 */
unsigned long long evaluate(void* a0, unsigned int *a1, int a2, unsigned long long a3)
{
    unsigned long long v1;  // rax
    unsigned long long v2;  // r10
    unsigned long v3;  // r8
    unsigned long v4;  // r8

    v1 = 0;
    v2 = 0;
    v3 = a2 - 1;
    if (a2 - 1 < 0)
    {
        *(unsigned long *)a0 = 0;
        return 0;
    }
    do
    {
        v4 = v3;
        v2 = a3 * v2 + v1;
        v1 = (unsigned int)a3 * (unsigned int)v1 + a1[v4];
        v3 = (unsigned int)v4 - 1;
    } while ((int)((v4 & 0xffffffff) - 1) >= 0);
    *(unsigned int *)a0 = v1;
    *(unsigned int *)&a0[4] = v2;
    return v1;
}


