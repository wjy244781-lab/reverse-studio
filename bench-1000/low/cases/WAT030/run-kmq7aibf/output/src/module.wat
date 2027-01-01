(module
  (type $t0 (func (param i32 i32) (result f32)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result f32)
    local.get $p0
    f32.convert_i32_s
    f32.const 0x1.fep+7 (;=255;)
    f32.div
    f32.const 0x0p+0 (;=0;)
    f32.max
    f32.const 0x1p+0 (;=1;)
    f32.min)
  (export "run" (func $run)))
