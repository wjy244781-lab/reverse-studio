(module
  
  (func (export "run") (param $x i32) (param $y i32) (result i32)
    local.get $x local.get $y i32.const 4 i32.mul i32.shr_u i32.const 15 i32.and
  )
)
