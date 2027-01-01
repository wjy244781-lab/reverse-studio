(module
  (memory (export "memory") 1 3) (data (i32.const 0) "accdfaba")
  (func (export "run") (param $x i32) (param $y i32) (result i32)
    (local $i i32)
    local.get $x i32.const 7 i32.and i32.const 97 i32.add local.set $x
    loop $find
        local.get $i i32.load8_u local.get $x i32.eq if local.get $i return end
        local.get $i i32.const 1 i32.add local.tee $i i32.const 8 i32.lt_u br_if $find
    end i32.const -1
  )
)
