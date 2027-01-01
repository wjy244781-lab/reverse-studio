(module
  (memory (export "memory") 1 3)
    (func $init i32.const 0 i32.const 273 i32.store) (start $init)
  (func (export "run") (param $x i32) (param $y i32) (result i32)
    i32.const 0 i32.load local.get $x i32.add
  )
)
