/* 0x180001000 */
void small(long long a0, unsigned int a1, unsigned short a2)
{
    sub_180001070(a0, a1, a2);
    return;
}


/* 0x180001040 */
void large(long long a0, unsigned int a1, long long a2)
{
    sub_180001140(a0, a1, a2);
    return;
}


/* 0x180001070 */
void sub_180001070(short *a0, int a1, short a2)
{
    int j;  // [bp-0x18]
    int i;  // [bp-0x14]
    int v2;  // [bp-0x10]
    int v3;  // [bp-0xc]

    i = 0;
    v3 = a1;
    while (i < v3)
    {
        v2 = (i + v3) / 2;
        if (a0[v2] < a2)
            i = v2 + 1;
        else
            v3 = v2;
    }
    for (j = a1; j > i; j -= 1)
    {
        a0[j] = *(short *)((char *)&a0[j] - 2);
    }
    a0[i] = a2;
    return;
}


/* 0x180001140 */
void sub_180001140(long long *a0, int a1, long long a2)
{
    int j;  // [bp-0x18]
    int i;  // [bp-0x14]
    int v2;  // [bp-0x10]
    int v3;  // [bp-0xc]

    i = 0;
    v3 = a1;
    while (i < v3)
    {
        v2 = (i + v3) / 2;
        if (a0[v2] < a2)
            i = v2 + 1;
        else
            v3 = v2;
    }
    for (j = a1; j > i; j -= 1)
    {
        a0[j] = *(long long *)((char *)&a0[j] - 8);
    }
    a0[i] = a2;
    return;
}


