(module
  (func $choose (param $n i32) (param $k i32) (result i32)
      local.get $k local.get $n i32.gt_u if i32.const 0 return end
      local.get $k i32.eqz local.get $n local.get $k i32.eq i32.or if i32.const 1 return end
      local.get $n i32.const 1 i32.sub local.tee $n local.get $k call $choose
      local.get $n local.get $k i32.const 1 i32.sub call $choose i32.add)
  (func (export "run") (param $x i32) (param $y i32) (result i32)
    local.get $x i32.const 11 i32.rem_u local.get $y i32.const 11 i32.rem_u call $choose
  )
)
