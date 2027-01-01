(module
  (type $t0 (func (param i32 i32) (result i32 i32)))
  (type $t1 (func (result i32 i32)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i32 i32)
    local.get $p0
    local.get $p1
    i32.gt_s
    if $I0 (result i32 i32)
      local.get $p1
      local.get $p0
    else
      local.get $p0
      local.get $p1
    end)
  (export "run" (func $run)))
