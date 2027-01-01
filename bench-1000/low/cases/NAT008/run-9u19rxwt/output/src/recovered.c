/* 0x180001000 */
typedef struct st_180001000_0 {
    unsigned int field_0;
    char padding_4[124];
    int field_80;
    unsigned int field_84;
} st_180001000_0;

unsigned int dequeue(st_180001000_0 *a0, unsigned int *a1)
{
    unsigned long idx;  // rax
    unsigned int v2;  // eax
    unsigned int v3;  // eax

    idx = a0->field_80;
    if ((unsigned int)idx == a0->field_84)
        return 0;
    *a1 = (&a0->field_0)[idx];
    v2 = a0->field_80 + 1;
    v3 = v2 & 0x8000001f;
    if ((int)(v2 & 0x8000001f) < 0)
        v3 = (v3 - 1 | 0xffffffe0) + 1;
    a0->field_80 = v3;
    return 1;
}


/* 0x180001040 */
typedef struct st_180001040_0 {
    unsigned int field_0;
    char padding_4[124];
    unsigned int field_80;
    unsigned int field_84;
} st_180001040_0;

unsigned int enqueue(st_180001040_0 *a0, unsigned int a1)
{
    unsigned long idx;  // rax
    unsigned int v2;  // r8d
    unsigned int v3;  // r8d

    idx = a0->field_84;
    v2 = (unsigned int)idx + 1;
    v3 = v2 & 0x8000001f;
    if ((int)(v2 & 0x8000001f) < 0)
        v3 = (v3 - 1 | 0xffffffe0) + 1;
    if (v3 != a0->field_80)
    {
        (&a0->field_0)[idx] = a1;
        a0->field_84 = v3;
        return 1;
    }
    return 0;
}


