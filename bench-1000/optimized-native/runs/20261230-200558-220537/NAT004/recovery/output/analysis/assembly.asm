; .text @ 0x180001000
0000000180001000    mov        qword ptr [rsp + 8], rbx
0000000180001005    push       rdi
0000000180001006    sub        rsp, 0x20
000000018000100a    mov        rdi, rcx
000000018000100d    test       rcx, rcx
0000000180001010    je         0x180001033
0000000180001012    mov        rcx, qword ptr [rcx + 8]
0000000180001016    call       0x180001000
000000018000101b    mov        rcx, qword ptr [rdi + 0x10]
000000018000101f    mov        ebx, eax
0000000180001021    call       0x180001000
0000000180001026    lea        edx, [rax + rbx]
0000000180001029    mov        eax, dword ptr [rdi + 4]
000000018000102c    imul       eax, dword ptr [rdi]
000000018000102f    add        eax, edx
0000000180001031    jmp        0x180001035
0000000180001033    xor        eax, eax
0000000180001035    mov        rbx, qword ptr [rsp + 0x30]
000000018000103a    add        rsp, 0x20
000000018000103e    pop        rdi
000000018000103f    ret        
