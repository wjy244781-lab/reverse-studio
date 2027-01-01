(module
  
  (func (export "run") (param $x i32) (param $y i32) (result i32)
    local.get $x i32x4.splat v128.const i32x4 2 12 24 48 i32x4.add
    local.get $y i32x4.splat i32x4.sub i32x4.extract_lane 2
  )
)
