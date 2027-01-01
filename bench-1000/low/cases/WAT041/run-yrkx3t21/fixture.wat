(module
  (memory (export "memory") 1 3)
  (func (export "run") (param $x i32) (param $y i32) (result i32)
    i32.const 0 local.get $x i32.store16 offset=1 align=1
    i32.const 0 i32.load8_u offset=1 i32.const 8 i32.shl
    i32.const 0 i32.load8_u offset=2 i32.or
  )
)
