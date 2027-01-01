(module
  
  (func (export "run") (param $x i32) (param $y i32) (result i32 i32)
    local.get $y i32.eqz if i32.const 1 local.set $y end
    local.get $x local.get $y i32.div_u local.get $x local.get $y i32.rem_u
  )
)
