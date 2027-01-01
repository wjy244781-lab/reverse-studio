(module
  
  (func (export "run") (param $x i32) (param $y i32) (result i32)
    (local $pos i32) (local $z i32)
    loop $bits
        local.get $z local.get $x i32.const 1 i32.and local.get $pos i32.shl i32.or
        local.get $y i32.const 1 i32.and local.get $pos i32.const 1 i32.add i32.shl i32.or local.set $z
        local.get $x i32.const 1 i32.shr_u local.set $x
        local.get $y i32.const 1 i32.shr_u local.set $y
        local.get $pos i32.const 2 i32.add local.tee $pos i32.const 32 i32.lt_u br_if $bits
    end
    local.get $z
  )
)
