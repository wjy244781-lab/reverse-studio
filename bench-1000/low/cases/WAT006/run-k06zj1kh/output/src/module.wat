(module
  (type $t0 (func (param i32 i32) (result i32)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i32)
    local.get $p0
    i32.extend16_s
    local.get $p1
    i32.extend16_s
    i32.add
    i32.const 2
    i32.div_s)
  (export "run" (func $run)))
