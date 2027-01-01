; .text @ 0x180001000
0000000180001000    mov        word ptr [rsp + 0x18], r8w
0000000180001006    mov        dword ptr [rsp + 0x10], edx
000000018000100a    mov        qword ptr [rsp + 8], rcx
000000018000100f    sub        rsp, 0x28
0000000180001013    movzx      r8d, word ptr [rsp + 0x40]
0000000180001019    mov        edx, dword ptr [rsp + 0x38]
000000018000101d    mov        rcx, qword ptr [rsp + 0x30]
0000000180001022    call       0x180001070
0000000180001027    nop        
0000000180001028    add        rsp, 0x28
000000018000102c    ret        
000000018000102d    int3       
000000018000102e    int3       
000000018000102f    int3       
0000000180001030    int3       
0000000180001031    int3       
0000000180001032    int3       
0000000180001033    int3       
0000000180001034    int3       
0000000180001035    int3       
0000000180001036    int3       
0000000180001037    int3       
0000000180001038    int3       
0000000180001039    int3       
000000018000103a    int3       
000000018000103b    int3       
000000018000103c    int3       
000000018000103d    int3       
000000018000103e    int3       
000000018000103f    int3       
0000000180001040    mov        qword ptr [rsp + 0x18], r8
0000000180001045    mov        dword ptr [rsp + 0x10], edx
0000000180001049    mov        qword ptr [rsp + 8], rcx
000000018000104e    sub        rsp, 0x28
0000000180001052    mov        r8, qword ptr [rsp + 0x40]
0000000180001057    mov        edx, dword ptr [rsp + 0x38]
000000018000105b    mov        rcx, qword ptr [rsp + 0x30]
0000000180001060    call       0x180001140
0000000180001065    nop        
0000000180001066    add        rsp, 0x28
000000018000106a    ret        
000000018000106b    int3       
000000018000106c    int3       
000000018000106d    int3       
000000018000106e    int3       
000000018000106f    int3       
0000000180001070    mov        word ptr [rsp + 0x18], r8w
0000000180001076    mov        dword ptr [rsp + 0x10], edx
000000018000107a    mov        qword ptr [rsp + 8], rcx
000000018000107f    sub        rsp, 0x18
0000000180001083    mov        dword ptr [rsp + 4], 0
000000018000108b    mov        eax, dword ptr [rsp + 0x28]
000000018000108f    mov        dword ptr [rsp + 0xc], eax
0000000180001093    mov        eax, dword ptr [rsp + 0xc]
0000000180001097    cmp        dword ptr [rsp + 4], eax
000000018000109b    jge        0x1800010df
000000018000109d    mov        eax, dword ptr [rsp + 0xc]
00000001800010a1    mov        ecx, dword ptr [rsp + 4]
00000001800010a5    add        ecx, eax
00000001800010a7    mov        eax, ecx
00000001800010a9    cdq        
00000001800010aa    sub        eax, edx
00000001800010ac    sar        eax, 1
00000001800010ae    mov        dword ptr [rsp + 8], eax
00000001800010b2    movsxd     rax, dword ptr [rsp + 8]
00000001800010b7    mov        rcx, qword ptr [rsp + 0x20]
00000001800010bc    movsx      eax, word ptr [rcx + rax*2]
00000001800010c0    movsx      ecx, word ptr [rsp + 0x30]
00000001800010c5    cmp        eax, ecx
00000001800010c7    jge        0x1800010d5
00000001800010c9    mov        eax, dword ptr [rsp + 8]
00000001800010cd    inc        eax
00000001800010cf    mov        dword ptr [rsp + 4], eax
00000001800010d3    jmp        0x1800010dd
00000001800010d5    mov        eax, dword ptr [rsp + 8]
00000001800010d9    mov        dword ptr [rsp + 0xc], eax
00000001800010dd    jmp        0x180001093
00000001800010df    mov        eax, dword ptr [rsp + 0x28]
00000001800010e3    mov        dword ptr [rsp], eax
00000001800010e6    jmp        0x1800010f0
00000001800010e8    mov        eax, dword ptr [rsp]
00000001800010eb    dec        eax
00000001800010ed    mov        dword ptr [rsp], eax
00000001800010f0    mov        eax, dword ptr [rsp + 4]
00000001800010f4    cmp        dword ptr [rsp], eax
00000001800010f7    jle        0x180001119
00000001800010f9    mov        eax, dword ptr [rsp]
00000001800010fc    dec        eax
00000001800010fe    cdqe       
0000000180001100    movsxd     rcx, dword ptr [rsp]
0000000180001104    mov        rdx, qword ptr [rsp + 0x20]
0000000180001109    mov        r8, qword ptr [rsp + 0x20]
000000018000110e    movzx      eax, word ptr [r8 + rax*2]
0000000180001113    mov        word ptr [rdx + rcx*2], ax
0000000180001117    jmp        0x1800010e8
0000000180001119    movsxd     rax, dword ptr [rsp + 4]
000000018000111e    mov        rcx, qword ptr [rsp + 0x20]
0000000180001123    movzx      edx, word ptr [rsp + 0x30]
0000000180001128    mov        word ptr [rcx + rax*2], dx
000000018000112c    add        rsp, 0x18
0000000180001130    ret        
0000000180001131    int3       
0000000180001132    int3       
0000000180001133    int3       
0000000180001134    int3       
0000000180001135    int3       
0000000180001136    int3       
0000000180001137    int3       
0000000180001138    int3       
0000000180001139    int3       
000000018000113a    int3       
000000018000113b    int3       
000000018000113c    int3       
000000018000113d    int3       
000000018000113e    int3       
000000018000113f    int3       
0000000180001140    mov        qword ptr [rsp + 0x18], r8
0000000180001145    mov        dword ptr [rsp + 0x10], edx
0000000180001149    mov        qword ptr [rsp + 8], rcx
000000018000114e    sub        rsp, 0x18
0000000180001152    mov        dword ptr [rsp + 4], 0
000000018000115a    mov        eax, dword ptr [rsp + 0x28]
000000018000115e    mov        dword ptr [rsp + 0xc], eax
0000000180001162    mov        eax, dword ptr [rsp + 0xc]
0000000180001166    cmp        dword ptr [rsp + 4], eax
000000018000116a    jge        0x1800011ac
000000018000116c    mov        eax, dword ptr [rsp + 0xc]
0000000180001170    mov        ecx, dword ptr [rsp + 4]
0000000180001174    add        ecx, eax
0000000180001176    mov        eax, ecx
0000000180001178    cdq        
0000000180001179    sub        eax, edx
000000018000117b    sar        eax, 1
000000018000117d    mov        dword ptr [rsp + 8], eax
0000000180001181    movsxd     rax, dword ptr [rsp + 8]
0000000180001186    mov        rcx, qword ptr [rsp + 0x20]
000000018000118b    mov        rdx, qword ptr [rsp + 0x30]
0000000180001190    cmp        qword ptr [rcx + rax*8], rdx
0000000180001194    jge        0x1800011a2
0000000180001196    mov        eax, dword ptr [rsp + 8]
000000018000119a    inc        eax
000000018000119c    mov        dword ptr [rsp + 4], eax
00000001800011a0    jmp        0x1800011aa
00000001800011a2    mov        eax, dword ptr [rsp + 8]
00000001800011a6    mov        dword ptr [rsp + 0xc], eax
00000001800011aa    jmp        0x180001162
00000001800011ac    mov        eax, dword ptr [rsp + 0x28]
00000001800011b0    mov        dword ptr [rsp], eax
00000001800011b3    jmp        0x1800011bd
00000001800011b5    mov        eax, dword ptr [rsp]
00000001800011b8    dec        eax
00000001800011ba    mov        dword ptr [rsp], eax
00000001800011bd    mov        eax, dword ptr [rsp + 4]
00000001800011c1    cmp        dword ptr [rsp], eax
00000001800011c4    jle        0x1800011e5
00000001800011c6    mov        eax, dword ptr [rsp]
00000001800011c9    dec        eax
00000001800011cb    cdqe       
00000001800011cd    movsxd     rcx, dword ptr [rsp]
00000001800011d1    mov        rdx, qword ptr [rsp + 0x20]
00000001800011d6    mov        r8, qword ptr [rsp + 0x20]
00000001800011db    mov        rax, qword ptr [r8 + rax*8]
00000001800011df    mov        qword ptr [rdx + rcx*8], rax
00000001800011e3    jmp        0x1800011b5
00000001800011e5    movsxd     rax, dword ptr [rsp + 4]
00000001800011ea    mov        rcx, qword ptr [rsp + 0x20]
00000001800011ef    mov        rdx, qword ptr [rsp + 0x30]
00000001800011f4    mov        qword ptr [rcx + rax*8], rdx
00000001800011f8    add        rsp, 0x18
00000001800011fc    ret        
