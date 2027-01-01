(module
  
  (func (export "run") (param $x i32) (param $y i32) (result i64)
    local.get $x i64.extend_i32_s local.get $y i64.extend_i32_s i64.mul
    i64.const 16 i64.shr_s
  )
)
