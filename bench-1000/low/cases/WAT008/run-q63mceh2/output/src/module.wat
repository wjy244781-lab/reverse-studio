(module
  (type $t0 (func (param i32 i32) (result i32 i32)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i32 i32)
    local.get $p0
    i32.ctz
    i32.const 31
    local.get $p0
    i32.clz
    i32.sub)
  (export "run" (func $run)))
