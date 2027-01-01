(module
  (type $t0 (func (param i32 i32) (result i32)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i32)
    local.get $p0
    i32x4.splat
    v128.const i32x4 0x00000002 0x0000000c 0x00000018 0x00000030
    i32x4.add
    local.get $p1
    i32x4.splat
    i32x4.sub
    i32x4.extract_lane 2)
  (export "run" (func $run)))
