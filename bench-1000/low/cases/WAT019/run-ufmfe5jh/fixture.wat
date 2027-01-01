(module
  
  (func (export "run") (param $x i32) (param $y i32) (result i32)
    (local $sum i32)
    loop $digits
        local.get $sum local.get $x i32.const 10 i32.rem_u i32.add local.set $sum
        local.get $x i32.const 10 i32.div_u local.tee $x br_if $digits
    end local.get $sum
  )
)
