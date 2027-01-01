(module
  (memory (export "memory") 1 3)
  (func (export "run") (param $x i32) (param $y i32) (result i32)
    (local $i i32) (local $j i32) (local $v i32)
    i32.const 0 local.get $x i32.store i32.const 4 local.get $y i32.store
    i32.const 1 local.set $i
    loop $outer
        local.get $i local.tee $j i32.load8_u local.set $v
        block $stop loop $shift
            local.get $j i32.eqz br_if $stop
            local.get $j i32.const 1 i32.sub i32.load8_u local.get $v i32.le_u br_if $stop
            local.get $j local.get $j i32.const 1 i32.sub local.tee $j i32.load8_u i32.store8
            br $shift
        end end
        local.get $j local.get $v i32.store8
        local.get $i i32.const 1 i32.add local.tee $i i32.const 8 i32.lt_u br_if $outer
    end
    i32.const 3 i32.load8_u i32.const 4 i32.load8_u i32.add i32.const 1 i32.shr_u
  )
)
