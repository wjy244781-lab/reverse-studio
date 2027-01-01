(module
  
  (func (export "run") (param $x i32) (param $y i32) (result i32)
    (local $left i32) i32.const 12 local.set $left
    block $done loop $step
        local.get $x local.get $y i32.eq br_if $done
        local.get $x i32.const 1 i32.const -1 local.get $x local.get $y i32.lt_s select i32.add local.set $x
        local.get $left i32.const 1 i32.sub local.tee $left br_if $step
    end end local.get $x
  )
)
