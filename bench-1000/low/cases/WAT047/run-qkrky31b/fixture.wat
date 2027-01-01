(module
  (memory (export "memory") 1 3)
  (func (export "run") (param $x i32) (param $y i32) (result i32)
    (local $i i32) (local $sum i32)
    i32.const 0 local.get $x i32.store
    loop $sum_next
        local.get $i i32.const 2 i32.shl
        local.get $i i32.load8_u local.get $sum i32.add local.tee $sum i32.store offset=16
        local.get $i i32.const 1 i32.add local.tee $i i32.const 4 i32.lt_u br_if $sum_next
    end local.get $y i32.const 3 i32.and i32.const 2 i32.shl i32.load offset=16
  )
)
