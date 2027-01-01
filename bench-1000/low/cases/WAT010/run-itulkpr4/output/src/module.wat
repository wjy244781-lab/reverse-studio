(module
  (type $t0 (func (param i32 i32) (result i32)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i32)
    local.get $p0
    i32.const 1
    i32.le_s
    if $I0 (result i32)
      i32.const 1
    else
      i32.const 1
      i32.const 32
      local.get $p0
      i32.const 1
      i32.sub
      i32.clz
      i32.sub
      i32.shl
    end)
  (export "run" (func $run)))
