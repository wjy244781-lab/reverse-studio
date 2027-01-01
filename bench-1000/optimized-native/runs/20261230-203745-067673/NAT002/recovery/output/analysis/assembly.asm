; .text @ 0x180001000
0000000180001000    mov        dword ptr [rsp + 0x20], r9d
0000000180001005    mov        dword ptr [rsp + 0x18], r8d
000000018000100a    mov        dword ptr [rsp + 0x10], edx
000000018000100e    mov        qword ptr [rsp + 8], rcx
0000000180001013    sub        rsp, 0x18
0000000180001017    mov        dword ptr [rsp], 0
000000018000101e    mov        eax, dword ptr [rsp + 0x28]
0000000180001022    mov        dword ptr [rsp + 8], eax
0000000180001026    mov        eax, dword ptr [rsp + 8]
000000018000102a    cmp        dword ptr [rsp], eax
000000018000102d    jge        0x18000108c
000000018000102f    mov        eax, dword ptr [rsp]
0000000180001032    mov        ecx, dword ptr [rsp + 8]
0000000180001036    sub        ecx, eax
0000000180001038    mov        eax, ecx
000000018000103a    cdq        
000000018000103b    sub        eax, edx
000000018000103d    sar        eax, 1
000000018000103f    mov        ecx, dword ptr [rsp]
0000000180001042    add        ecx, eax
0000000180001044    mov        eax, ecx
0000000180001046    mov        dword ptr [rsp + 4], eax
000000018000104a    movsxd     rax, dword ptr [rsp + 4]
000000018000104f    mov        rcx, qword ptr [rsp + 0x20]
0000000180001054    mov        edx, dword ptr [rsp + 0x30]
0000000180001058    cmp        dword ptr [rcx + rax*4], edx
000000018000105b    jl         0x180001077
000000018000105d    cmp        dword ptr [rsp + 0x38], 0
0000000180001062    je         0x180001082
0000000180001064    movsxd     rax, dword ptr [rsp + 4]
0000000180001069    mov        rcx, qword ptr [rsp + 0x20]
000000018000106e    mov        edx, dword ptr [rsp + 0x30]
0000000180001072    cmp        dword ptr [rcx + rax*4], edx
0000000180001075    jne        0x180001082
0000000180001077    mov        eax, dword ptr [rsp + 4]
000000018000107b    inc        eax
000000018000107d    mov        dword ptr [rsp], eax
0000000180001080    jmp        0x18000108a
0000000180001082    mov        eax, dword ptr [rsp + 4]
0000000180001086    mov        dword ptr [rsp + 8], eax
000000018000108a    jmp        0x180001026
000000018000108c    mov        eax, dword ptr [rsp]
000000018000108f    add        rsp, 0x18
0000000180001093    ret        
0000000180001094    int3       
0000000180001095    int3       
0000000180001096    int3       
0000000180001097    int3       
0000000180001098    int3       
0000000180001099    int3       
000000018000109a    int3       
000000018000109b    int3       
000000018000109c    int3       
000000018000109d    int3       
000000018000109e    int3       
000000018000109f    int3       
00000001800010a0    mov        dword ptr [rsp + 0x18], r8d
00000001800010a5    mov        dword ptr [rsp + 0x10], edx
00000001800010a9    mov        qword ptr [rsp + 8], rcx
00000001800010ae    sub        rsp, 0x38
00000001800010b2    mov        r9d, 1
00000001800010b8    mov        r8d, dword ptr [rsp + 0x50]
00000001800010bd    mov        edx, dword ptr [rsp + 0x48]
00000001800010c1    mov        rcx, qword ptr [rsp + 0x40]
00000001800010c6    call       0x180001000
00000001800010cb    mov        dword ptr [rsp + 0x20], eax
00000001800010cf    xor        r9d, r9d
00000001800010d2    mov        r8d, dword ptr [rsp + 0x50]
00000001800010d7    mov        edx, dword ptr [rsp + 0x48]
00000001800010db    mov        rcx, qword ptr [rsp + 0x40]
00000001800010e0    call       0x180001000
00000001800010e5    mov        ecx, dword ptr [rsp + 0x20]
00000001800010e9    sub        ecx, eax
00000001800010eb    mov        eax, ecx
00000001800010ed    add        rsp, 0x38
00000001800010f1    ret        
