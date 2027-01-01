(module
  
  (func (export "run") (param $x i32) (param $y i32) (result i32)
    (local $carry i32) (local $count i32)
    loop $L
        local.get $x i32.const 10 i32.rem_u local.get $y i32.const 10 i32.rem_u i32.add
        local.get $carry i32.add i32.const 9 i32.gt_u local.tee $carry
        local.get $count i32.add local.set $count
        local.get $x i32.const 10 i32.div_u local.tee $x
        local.get $y i32.const 10 i32.div_u local.tee $y i32.or br_if $L
    end local.get $count
  )
)
