(module
  (type $t0 (func (param i32 i32) (result i32)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i32)
    local.get $p0
    local.get $p1
    i32.gt_s
    local.get $p0
    local.get $p1
    i32.lt_s
    i32.sub)
  (export "run" (func $run)))
