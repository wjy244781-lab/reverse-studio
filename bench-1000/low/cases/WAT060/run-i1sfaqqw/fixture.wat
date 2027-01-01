(module
  (memory (export "memory") 1 3)
  (func (export "run") (param $x i32) (param $y i32) (result i32)
    (local $i i32) (local $j i32) (local $k i32) (local $sum i32)
    i32.const 0 local.get $x i32.store i32.const 4 local.get $y i32.store
    loop $rows
        i32.const 0 local.set $j
        loop $cols
            i32.const 0 local.set $k i32.const 0 local.set $sum
            loop $dot
                local.get $sum
                local.get $i i32.const 2 i32.mul local.get $k i32.add i32.load8_s
                local.get $k i32.const 2 i32.mul local.get $j i32.add i32.load8_s offset=4
                i32.mul i32.add local.set $sum
                local.get $k i32.const 1 i32.add local.tee $k i32.const 2 i32.lt_u br_if $dot
            end
            local.get $i i32.const 2 i32.mul local.get $j i32.add i32.const 2 i32.shl
            local.get $sum i32.store offset=16
            local.get $j i32.const 1 i32.add local.tee $j i32.const 2 i32.lt_u br_if $cols
        end
        local.get $i i32.const 1 i32.add local.tee $i i32.const 2 i32.lt_u br_if $rows
    end i32.const 16 i32.load i32.const 28 i32.load i32.add
  )
)
