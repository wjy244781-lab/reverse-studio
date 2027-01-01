(module
  
  (func (export "run") (param $x i32) (param $y i32) (result f64)
    local.get $x f64.convert_i32_s local.get $x f64.convert_i32_s f64.mul
    local.get $y f64.convert_i32_s local.get $y f64.convert_i32_s f64.mul f64.add f64.sqrt
  )
)
