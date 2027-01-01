(module
  
  (func (export "run") (param $x i32) (param $y i32) (result i32 i32 i32)
    local.get $x i32.const 3600 i32.div_u
    local.get $x i32.const 60 i32.div_u i32.const 60 i32.rem_u
    local.get $x i32.const 60 i32.rem_u
  )
)
