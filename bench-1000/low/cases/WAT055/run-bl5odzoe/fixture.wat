(module
  
  (func (export "run") (param $x i32) (param $y i32) (result i32)
    local.get $x i16x8.splat local.get $y i16x8.replace_lane 1
    v128.const i16x8 4 -3 0 0 0 0 0 0 i32x4.dot_i16x8_s i32x4.extract_lane 0
  )
)
