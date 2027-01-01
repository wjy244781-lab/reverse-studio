(module
  
  (func (export "run") (param $x i32) (param $y i32) (result i32)
    i32.const 28 local.get $x i32.const 4 i32.rem_s i32.eqz
    local.get $x i32.const 100 i32.rem_s i32.const 0 i32.ne
    local.get $x i32.const 400 i32.rem_s i32.eqz i32.or i32.and i32.add
  )
)
