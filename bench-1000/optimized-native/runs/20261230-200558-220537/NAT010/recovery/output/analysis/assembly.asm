; .text @ 0x180001000
0000000180001000    mov        qword ptr [rsp + 8], rcx
0000000180001005    sub        rsp, 0x18
0000000180001009    mov        dword ptr [rsp], 0
0000000180001010    mov        dword ptr [rsp + 4], 1
0000000180001018    jmp        0x180001027
000000018000101a    mov        rax, qword ptr [rsp + 0x20]
000000018000101f    inc        rax
0000000180001022    mov        qword ptr [rsp + 0x20], rax
0000000180001027    mov        rax, qword ptr [rsp + 0x20]
000000018000102c    movsx      eax, byte ptr [rax]
000000018000102f    test       eax, eax
0000000180001031    je         0x1800010df
0000000180001037    mov        eax, dword ptr [rsp]
000000018000103a    mov        dword ptr [rsp + 8], eax
000000018000103e    cmp        dword ptr [rsp + 8], 0
0000000180001043    je         0x180001058
0000000180001045    cmp        dword ptr [rsp + 8], 1
000000018000104a    je         0x180001087
000000018000104c    cmp        dword ptr [rsp + 8], 2
0000000180001051    je         0x18000109d
0000000180001053    jmp        0x1800010da
0000000180001058    mov        rax, qword ptr [rsp + 0x20]
000000018000105d    movsx      eax, byte ptr [rax]
0000000180001060    cmp        eax, 0x22
0000000180001063    jne        0x18000106e
0000000180001065    mov        dword ptr [rsp], 1
000000018000106c    jmp        0x180001085
000000018000106e    mov        rax, qword ptr [rsp + 0x20]
0000000180001073    movsx      eax, byte ptr [rax]
0000000180001076    cmp        eax, 0x2c
0000000180001079    jne        0x180001085
000000018000107b    mov        eax, dword ptr [rsp + 4]
000000018000107f    inc        eax
0000000180001081    mov        dword ptr [rsp + 4], eax
0000000180001085    jmp        0x1800010da
0000000180001087    mov        rax, qword ptr [rsp + 0x20]
000000018000108c    movsx      eax, byte ptr [rax]
000000018000108f    cmp        eax, 0x22
0000000180001092    jne        0x18000109b
0000000180001094    mov        dword ptr [rsp], 2
000000018000109b    jmp        0x1800010da
000000018000109d    mov        rax, qword ptr [rsp + 0x20]
00000001800010a2    movsx      eax, byte ptr [rax]
00000001800010a5    cmp        eax, 0x22
00000001800010a8    jne        0x1800010b3
00000001800010aa    mov        dword ptr [rsp], 1
00000001800010b1    jmp        0x1800010da
00000001800010b3    mov        rax, qword ptr [rsp + 0x20]
00000001800010b8    movsx      eax, byte ptr [rax]
00000001800010bb    cmp        eax, 0x2c
00000001800010be    jne        0x1800010d3
00000001800010c0    mov        eax, dword ptr [rsp + 4]
00000001800010c4    inc        eax
00000001800010c6    mov        dword ptr [rsp + 4], eax
00000001800010ca    mov        dword ptr [rsp], 0
00000001800010d1    jmp        0x1800010da
00000001800010d3    mov        eax, 0xffffffff
00000001800010d8    jmp        0x1800010fb
00000001800010da    jmp        0x18000101a
00000001800010df    cmp        dword ptr [rsp], 1
00000001800010e3    jne        0x1800010ef
00000001800010e5    mov        dword ptr [rsp + 0xc], 0xffffffff
00000001800010ed    jmp        0x1800010f7
00000001800010ef    mov        eax, dword ptr [rsp + 4]
00000001800010f3    mov        dword ptr [rsp + 0xc], eax
00000001800010f7    mov        eax, dword ptr [rsp + 0xc]
00000001800010fb    add        rsp, 0x18
00000001800010ff    ret        
