(module
  (type $t0 (func (param i32 i32) (result i32 i32)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i32 i32)
    local.get $p1
    i32.eqz
    if $I0
      i32.const 1
      local.set $p1
    end
    local.get $p0
    local.get $p1
    i32.div_u
    local.get $p0
    local.get $p1
    i32.rem_u)
  (export "run" (func $run)))
