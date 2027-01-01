(module
  (type $t0 (func (param i32 i32) (result f64)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result f64)
    local.get $p0
    f64.convert_i32_s
    local.get $p0
    f64.convert_i32_s
    f64.mul
    local.get $p1
    f64.convert_i32_s
    local.get $p1
    f64.convert_i32_s
    f64.mul
    f64.add
    f64.sqrt)
  (export "run" (func $run)))
