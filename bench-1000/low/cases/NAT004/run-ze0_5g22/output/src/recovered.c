/* 0x180001000 */
typedef struct st_180001000_0 {
    unsigned int field_0;
    unsigned int field_4;
    void* field_8;
    void* field_10;
} st_180001000_0;

unsigned int workload(st_180001000_0 *a0)
{
    unsigned int v1;  // eax
    unsigned int v2;  // eax

    if (!a0)
        return 0;
    v1 = workload(a0->field_8);
    v2 = workload(a0->field_10);
    return a0->field_0 * a0->field_4 + v2 + v1;
}


