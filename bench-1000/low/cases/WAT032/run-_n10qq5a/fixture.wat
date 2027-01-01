(module
  
  (func (export "run") (param $x i32) (param $y i32) (result i64)
    local.get $x i64.extend_i32_s i64.const 1000 i64.mul
    local.get $y i64.extend_i32_u i64.const 1000 i64.rem_u i64.add
  )
)
