(module
  
  (func (export "run") (param $x i32) (param $y i32) (result i32)
    local.get $x f32.convert_i32_s i32.reinterpret_f32 i32.const 23 i32.shr_u
    i32.const 255 i32.and i32.const 127 i32.sub
  )
)
