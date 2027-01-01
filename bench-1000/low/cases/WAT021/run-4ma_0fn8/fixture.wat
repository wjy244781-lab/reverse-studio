(module
  
  (func (export "run") (param $x i32) (param $y i32) (result i32)
    (local $width i32)
    local.get $x i32.const 0 i32.lt_s if
        i32.const 1 local.set $width i32.const 0 local.get $x i32.sub local.set $x
    end
    loop $L
        local.get $width i32.const 1 i32.add local.set $width
        local.get $x i32.const 10 i32.div_u local.tee $x br_if $L
    end local.get $width
  )
)
