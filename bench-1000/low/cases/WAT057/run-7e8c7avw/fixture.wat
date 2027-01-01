(module
  (import "env" "scale" (func $discount (param i32 i32) (result i32)))
  (func (export "run") (param $x i32) (param $y i32) (result i32)
    local.get $x local.get $y i32.const 101 i32.rem_u call $discount
  )
)
