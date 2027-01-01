(module
  
  (func (export "run") (param $x i32) (param $y i32) (result f32)
    local.get $x f32.convert_i32_s f32.const 255 f32.div f32.const 0 f32.max f32.const 1 f32.min
  )
)
