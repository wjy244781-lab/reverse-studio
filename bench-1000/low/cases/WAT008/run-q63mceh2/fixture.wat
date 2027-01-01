(module
  
  (func (export "run") (param $x i32) (param $y i32) (result i32 i32)
    local.get $x i32.ctz i32.const 31 local.get $x i32.clz i32.sub
  )
)
