(module
  (type $t0 (func (param i32 i32) (result f64)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result f64)
    local.get $p0
    f64.convert_i32_s
    f64.const 0x1p+5 (;=32;)
    f64.sub
    f64.const 0x1.4p+2 (;=5;)
    f64.mul
    f64.const 0x1.2p+3 (;=9;)
    f64.div)
  (export "run" (func $run)))
