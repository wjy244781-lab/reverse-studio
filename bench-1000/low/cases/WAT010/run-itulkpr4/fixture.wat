(module
  
  (func (export "run") (param $x i32) (param $y i32) (result i32)
    local.get $x i32.const 1 i32.le_s
    if (result i32) i32.const 1
    else
        i32.const 1 i32.const 32 local.get $x i32.const 1 i32.sub i32.clz i32.sub i32.shl
    end
  )
)
