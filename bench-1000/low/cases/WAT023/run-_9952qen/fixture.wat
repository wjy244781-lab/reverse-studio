(module
  
  (func (export "run") (param $x i32) (param $y i32) (result i32)
    (local $lo i32) (local $hi i32) (local $m i32)
    i32.const 65536 local.set $hi
    block $done loop $L
        local.get $hi local.get $lo i32.sub i32.const 1 i32.le_u br_if $done
        local.get $hi local.get $lo i32.add i32.const 1 i32.shr_u local.tee $m
        local.get $m i32.mul local.get $x i32.le_u
        if local.get $m local.set $lo else local.get $m local.set $hi end br $L
    end end local.get $lo
  )
)
