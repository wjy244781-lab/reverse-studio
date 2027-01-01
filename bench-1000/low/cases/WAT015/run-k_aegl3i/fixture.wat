(module
  
  (func (export "run") (param $x i32) (param $y i32) (result i32)
    (local $a i32) (local $b i32) (local $next i32)
    local.get $x i32.const 46 i32.rem_u local.set $x
    i32.const 1 local.set $b
    block $end loop $step
        local.get $x i32.eqz br_if $end
        local.get $a local.get $b i32.add local.set $next
        local.get $b local.set $a local.get $next local.set $b
        local.get $x i32.const 1 i32.sub local.set $x br $step
    end end local.get $a
  )
)
