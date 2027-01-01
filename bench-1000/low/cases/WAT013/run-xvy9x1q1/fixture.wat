(module
  
  (func (export "run") (param $x i32) (param $y i32) (result i32)
    (local $total i32)
    local.get $x i32.const 255 i32.and local.set $x
    block $end loop $L
        local.get $x i32.eqz br_if $end
        local.get $total local.get $x i32.add local.set $total
        local.get $x i32.const 1 i32.sub local.set $x
        br $L
    end end local.get $total
  )
)
