(module
  
  (func (export "run") (param $x i32) (param $y i32) (result i32 i32)
    local.get $x local.get $y i32.gt_s
    if (result i32 i32) local.get $y local.get $x else local.get $x local.get $y end
  )
)
