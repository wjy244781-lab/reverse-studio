(module
  
  (func (export "run") (param $x i32) (param $y i32) (result f64)
    local.get $x f64.convert_i32_s f64.const 32 f64.sub f64.const 5 f64.mul f64.const 9 f64.div
  )
)
