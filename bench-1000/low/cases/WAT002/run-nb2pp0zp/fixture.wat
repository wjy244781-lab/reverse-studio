(module
  
  (func (export "run") (param $x i32) (param $y i32) (result i32)
    local.get $x i32.const 0 i32.lt_s
    if (result i32) i32.const 0
    else
        local.get $x i32.const 120 i32.gt_s
        if (result i32) i32.const 120 else local.get $x end
    end
  )
)
