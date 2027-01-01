; .text @ 0x180001000
0000000180001000    dec        edx
0000000180001002    mov        r8d, ecx
0000000180001005    cmp        edx, 0xb
0000000180001008    ja         0x180001084
000000018000100a    movsxd     rax, edx
000000018000100d    lea        rcx, [rip - 0x1014]
0000000180001014    mov        edx, dword ptr [rcx + rax*4 + 0x108c]
000000018000101b    add        rdx, rcx
000000018000101e    jmp        rdx
0000000180001020    mov        eax, r8d
0000000180001023    and        eax, 0x80000003
0000000180001028    jge        0x180001031
000000018000102a    dec        eax
000000018000102c    or         eax, 0xfffffffc
000000018000102f    inc        eax
0000000180001031    test       eax, eax
0000000180001033    jne        0x180001072
0000000180001035    mov        eax, 0x51eb851f
000000018000103a    imul       r8d
000000018000103d    sar        edx, 5
0000000180001040    mov        ecx, edx
0000000180001042    shr        ecx, 0x1f
0000000180001045    add        edx, ecx
0000000180001047    imul       edx, edx, 0x64
000000018000104a    cmp        r8d, edx
000000018000104d    jne        0x18000106c
000000018000104f    mov        eax, 0x51eb851f
0000000180001054    imul       r8d
0000000180001057    sar        edx, 7
000000018000105a    mov        eax, edx
000000018000105c    shr        eax, 0x1f
000000018000105f    add        edx, eax
0000000180001061    imul       eax, edx, 0x190
0000000180001067    cmp        r8d, eax
000000018000106a    jne        0x180001072
000000018000106c    mov        eax, 0x1d
0000000180001071    ret        
0000000180001072    mov        eax, 0x1c
0000000180001077    ret        
0000000180001078    mov        eax, 0x1e
000000018000107d    ret        
000000018000107e    mov        eax, 0x1f
0000000180001083    ret        
0000000180001084    mov        eax, 0xffffffff
0000000180001089    ret        
000000018000108a    nop        
000000018000108c    jle        0x18000109e
000000018000108e    add        byte ptr [rax], al
0000000180001090    and        byte ptr [rax], dl
0000000180001092    add        byte ptr [rax], al
0000000180001094    jle        0x1800010a6
0000000180001096    add        byte ptr [rax], al
0000000180001098    js         0x1800010aa
000000018000109a    add        byte ptr [rax], al
000000018000109c    jle        0x1800010ae
000000018000109e    add        byte ptr [rax], al
00000001800010a0    js         0x1800010b2
00000001800010a2    add        byte ptr [rax], al
00000001800010a4    jle        0x1800010b6
00000001800010a6    add        byte ptr [rax], al
00000001800010a8    jle        0x1800010ba
00000001800010aa    add        byte ptr [rax], al
00000001800010ac    js         0x1800010be
00000001800010ae    add        byte ptr [rax], al
00000001800010b0    jle        0x1800010c2
00000001800010b2    add        byte ptr [rax], al
00000001800010b4    js         0x1800010c6
00000001800010b6    add        byte ptr [rax], al
00000001800010b8    jle        0x1800010ca
00000001800010ba    add        byte ptr [rax], al
