/* 0x180001000 */
int peak(int *a0, int a1, int *a2, int *a3)
{
    int v1;  // r8d
    int v2;  // r10d
    int i;  // ecx
    int v4;  // r9d

    if (a1 <= 0)
        return 0;
    v1 = *a0;
    v2 = 0;
    i = 1;
    *a3 = 0;
    *a2 = 0;
    v4 = v1;
    if (a1 <= 1)
        return v1;
    do
    {
        if (v1 < 0)
            v2 = i;
        v1 = (v1 >= 0 ? v1 : 0) + a0[i];
        if (v1 > v4)
        {
            *a2 = v2;
            v4 = v1;
            *a3 = i;
        }
        i += 1;
    } while (i < a1);
    return v4;
}


