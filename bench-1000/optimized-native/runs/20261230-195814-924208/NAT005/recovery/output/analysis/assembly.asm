; .text @ 0x180001000
0000000180001000    movsxd     r9, edx
0000000180001003    mov        r10, rcx
0000000180001006    test       edx, edx
0000000180001008    jne        0x180001010
000000018000100a    mov        eax, 0xffffffff
000000018000100f    ret        
0000000180001010    test       r8d, r8d
0000000180001013    jg         0x180001018
0000000180001015    mov        eax, dword ptr [rcx]
0000000180001017    ret        
0000000180001018    mov        eax, 0x51eb851f
000000018000101d    mul        r8d
0000000180001020    lea        eax, [r9 - 1]
0000000180001024    shr        edx, 5
0000000180001027    cmp        edx, eax
0000000180001029    jl         0x180001031
000000018000102b    mov        eax, dword ptr [rcx + r9*4 - 4]
0000000180001030    ret        
0000000180001031    imul       ecx, edx, 0x64
0000000180001034    mov        eax, 0x51eb851f
0000000180001039    sub        r8d, ecx
000000018000103c    mov        ecx, edx
000000018000103e    mov        edx, 0x64
0000000180001043    sub        edx, r8d
0000000180001046    imul       edx, dword ptr [r10 + rcx*4]
000000018000104b    imul       r8d, dword ptr [r10 + rcx*4 + 4]
0000000180001051    add        edx, r8d
0000000180001054    imul       edx
0000000180001056    sar        edx, 5
0000000180001059    mov        eax, edx
000000018000105b    shr        eax, 0x1f
000000018000105e    add        eax, edx
0000000180001060    ret        
