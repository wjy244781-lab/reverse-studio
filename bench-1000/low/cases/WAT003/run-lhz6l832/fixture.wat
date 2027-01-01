(module
  
  (func (export "run") (param $x i32) (param $y i32) (result i32)
    local.get $x i32.const 60 i32.div_s
    local.get $x i32.const 60 i32.rem_s i32.const 0 i32.lt_s i32.sub
  )
)
