(module
  (memory (export "memory") 1 3) (data $digits "0123456789ABCDEF")
  (func (export "run") (param $x i32) (param $y i32) (result i32)
    i32.const 0 local.get $x i32.const 15 i32.and i32.const 1 memory.init $digits
    i32.const 0 i32.load8_u
  )
)
