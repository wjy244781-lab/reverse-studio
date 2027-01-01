(module
  
  (func (export "run") (param $x i32) (param $y i32) (result i32)
    local.get $y local.get $x i32.lt_s if i32.const 0 return end
    local.get $y i64.extend_i32_s local.get $x i64.extend_i32_s i64.sub
    i64.const 1 i64.add i64.const 7 i64.div_u i32.wrap_i64
  )
)
