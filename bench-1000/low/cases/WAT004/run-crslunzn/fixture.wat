(module
  
  (func (export "run") (param $x i32) (param $y i32) (result i32)
    local.get $x i32.const 31 i32.and i32.const 11 i32.shl
    local.get $y i32.const 63 i32.and i32.const 5 i32.shl i32.or
    local.get $x local.get $y i32.add i32.const 31 i32.and i32.or
  )
)
