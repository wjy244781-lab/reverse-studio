(module
  (memory (export "memory") 1 3)
  (func (export "run") (param $x i32) (param $y i32) (result f64)
    (local $i i32) (local $count i32)
    i32.const 0 local.get $x i32.store i32.const 4 local.get $y i32.store
    loop $scan
        local.get $count i32.const 1065233 local.get $i i32.load8_u i32.const 26 i32.rem_u
        i32.shr_u i32.const 1 i32.and i32.add local.set $count
        local.get $i i32.const 1 i32.add local.tee $i i32.const 8 i32.lt_u br_if $scan
    end local.get $count f64.convert_i32_u f64.const 8 f64.div
  )
)
