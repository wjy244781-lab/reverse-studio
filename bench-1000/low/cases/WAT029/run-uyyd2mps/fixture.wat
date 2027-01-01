(module
  
  (func (export "run") (param $x i32) (param $y i32) (result i32)
    local.get $x f64.convert_i32_s f64.const 2 f64.div f64.nearest i32.trunc_f64_s
  )
)
