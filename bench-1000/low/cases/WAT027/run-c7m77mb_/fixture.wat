(module
  (global $prev (export "state") (mut f32) (f32.const 0))
  (func (export "run") (param $x i32) (param $y i32) (result f32)
    global.get $prev f32.const 0.75 f32.mul local.get $x f32.convert_i32_s
    f32.const 0.25 f32.mul f32.add global.set $prev global.get $prev
  )
)
