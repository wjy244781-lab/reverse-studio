(module
  
  (func (export "run") (param $x i32) (param $y i32) (result i32)
    (local $d i32)
    local.get $x local.get $y i32.sub local.tee $d
    i32.const 0 local.get $d i32.sub
    local.get $d i32.const 0 i32.ge_s select
  )
)
