; .text @ 0x180001000
0000000180001000    push       rbx
0000000180001002    push       rsi
0000000180001003    push       rdi
0000000180001004    mov        rbx, r9
0000000180001007    mov        rdi, r8
000000018000100a    mov        r11d, edx
000000018000100d    mov        rsi, rcx
0000000180001010    test       edx, edx
0000000180001012    jg         0x18000101a
0000000180001014    xor        eax, eax
0000000180001016    pop        rdi
0000000180001017    pop        rsi
0000000180001018    pop        rbx
0000000180001019    ret        
000000018000101a    mov        r8d, dword ptr [rcx]
000000018000101d    xor        r10d, r10d
0000000180001020    mov        ecx, 1
0000000180001025    mov        dword ptr [rbx], r10d
0000000180001028    mov        dword ptr [rdi], r10d
000000018000102b    mov        r9d, r8d
000000018000102e    cmp        r11d, ecx
0000000180001031    jle        0x180001072
0000000180001033    nop        dword ptr [rax]
0000000180001037    nop        word ptr [rax + rax]
0000000180001040    test       r8d, r8d
0000000180001043    mov        eax, ecx
0000000180001045    cmovns     eax, r10d
0000000180001049    xor        edx, edx
000000018000104b    test       r8d, r8d
000000018000104e    mov        r10d, eax
0000000180001051    mov        eax, ecx
0000000180001053    cmovns     edx, r8d
0000000180001057    mov        r8d, edx
000000018000105a    add        r8d, dword ptr [rsi + rax*4]
000000018000105e    cmp        r8d, r9d
0000000180001061    jle        0x18000106b
0000000180001063    mov        dword ptr [rdi], r10d
0000000180001066    mov        r9d, r8d
0000000180001069    mov        dword ptr [rbx], ecx
000000018000106b    inc        ecx
000000018000106d    cmp        ecx, r11d
0000000180001070    jl         0x180001040
0000000180001072    mov        eax, r9d
0000000180001075    pop        rdi
0000000180001076    pop        rsi
0000000180001077    pop        rbx
0000000180001078    ret        
