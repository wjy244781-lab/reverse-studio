(module
  
  (func (export "run") (param $x i32) (param $y i32) (result i64)
    (local $v i64)
    loop $digits
        local.get $v i64.const 10 i64.mul local.get $x i32.const 10 i32.rem_u i64.extend_i32_u i64.add local.set $v
        local.get $x i32.const 10 i32.div_u local.tee $x br_if $digits
    end local.get $v
  )
)
