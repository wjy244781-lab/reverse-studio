(module
  (type $t0 (func (param i32 i32) (result f32)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result f32)
    global.get $state
    f32.const 0x1.8p-1 (;=0.75;)
    f32.mul
    local.get $p0
    f32.convert_i32_s
    f32.const 0x1p-2 (;=0.25;)
    f32.mul
    f32.add
    global.set $state
    global.get $state)
  (global $state (mut f32) (f32.const 0x0p+0 (;=0;)))
  (export "state" (global $state))
  (export "run" (func $run)))
