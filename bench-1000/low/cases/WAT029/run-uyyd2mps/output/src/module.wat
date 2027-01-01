(module
  (type $t0 (func (param i32 i32) (result i32)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i32)
    local.get $p0
    f64.convert_i32_s
    f64.const 0x1p+1 (;=2;)
    f64.div
    f64.nearest
    i32.trunc_f64_s)
  (export "run" (func $run)))
