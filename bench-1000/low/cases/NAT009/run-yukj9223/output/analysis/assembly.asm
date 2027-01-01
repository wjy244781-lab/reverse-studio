; .text @ 0x180001000
0000000180001000    xor        eax, eax
0000000180001002    xor        r10d, r10d
0000000180001005    sub        r8d, 1
0000000180001009    js         0x18000102c
000000018000100b    nop        dword ptr [rax + rax]
0000000180001010    imul       r10d, r9d
0000000180001014    add        r10d, eax
0000000180001017    imul       eax, r9d
000000018000101b    add        eax, dword ptr [rdx + r8*4]
000000018000101f    sub        r8d, 1
0000000180001023    jns        0x180001010
0000000180001025    mov        dword ptr [rcx], eax
0000000180001027    mov        dword ptr [rcx + 4], r10d
000000018000102b    ret        
000000018000102c    mov        qword ptr [rcx], rax
000000018000102f    ret        
