(module
  (type $t0 (func (param i32 i32) (result i32)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i32)
    local.get $p0
    f32.convert_i32_s
    i32.reinterpret_f32
    i32.const 23
    i32.shr_u
    i32.const 255
    i32.and
    i32.const 127
    i32.sub)
  (export "run" (func $run)))
