(module
  (memory (export "memory") 1 3) (data (i32.const 0) "\08\06\08\06\08\04\00")
  (func (export "run") (param $x i32) (param $y i32) (result i32)
    local.get $x local.get $y i32.add i32.const 7 i32.rem_u i32.load8_u
  )
)
