; .text @ 0x180001000
0000000180001000    movsxd     rax, dword ptr [rcx + 0x80]
0000000180001007    mov        r8, rcx
000000018000100a    cmp        eax, dword ptr [rcx + 0x84]
0000000180001010    jne        0x180001015
0000000180001012    xor        eax, eax
0000000180001014    ret        
0000000180001015    mov        ecx, dword ptr [rcx + rax*4]
0000000180001018    mov        dword ptr [rdx], ecx
000000018000101a    mov        eax, dword ptr [r8 + 0x80]
0000000180001021    inc        eax
0000000180001023    and        eax, 0x8000001f
0000000180001028    jge        0x180001031
000000018000102a    dec        eax
000000018000102c    or         eax, 0xffffffe0
000000018000102f    inc        eax
0000000180001031    mov        dword ptr [r8 + 0x80], eax
0000000180001038    mov        eax, 1
000000018000103d    ret        
000000018000103e    int3       
000000018000103f    int3       
0000000180001040    movsxd     rax, dword ptr [rcx + 0x84]
0000000180001047    lea        r8d, [rax + 1]
000000018000104b    and        r8d, 0x8000001f
0000000180001052    jge        0x18000105e
0000000180001054    dec        r8d
0000000180001057    or         r8d, 0xffffffe0
000000018000105b    inc        r8d
000000018000105e    cmp        r8d, dword ptr [rcx + 0x80]
0000000180001065    jne        0x18000106a
0000000180001067    xor        eax, eax
0000000180001069    ret        
000000018000106a    mov        dword ptr [rcx + rax*4], edx
000000018000106d    mov        eax, 1
0000000180001072    mov        dword ptr [rcx + 0x84], r8d
0000000180001079    ret        
