(module
  (type $t0 (func (param i32 i32) (result i32)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i32)
    local.get $p0
    i16x8.splat
    local.get $p1
    i16x8.replace_lane 1
    v128.const i32x4 0xfffd0004 0x00000000 0x00000000 0x00000000
    i32x4.dot_i16x8_s
    i32x4.extract_lane 0)
  (export "run" (func $run)))
