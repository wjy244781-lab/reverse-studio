(module
  
  (func (export "run") (param $x i32) (param $y i32) (result i32)
    local.get $x i32.extend16_s local.get $y i32.extend16_s i32.add
    i32.const 2 i32.div_s
  )
)
