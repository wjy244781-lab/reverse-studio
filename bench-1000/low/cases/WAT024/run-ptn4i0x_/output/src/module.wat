(module
  (type $t0 (func (param i32 i32) (result i32)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i32)
    local.get $p1
    local.get $p0
    i32.lt_s
    if $I0
      i32.const 0
      return
    end
    local.get $p1
    i64.extend_i32_s
    local.get $p0
    i64.extend_i32_s
    i64.sub
    i64.const 1
    i64.add
    i64.const 7
    i64.div_u
    i32.wrap_i64)
  (export "run" (func $run)))
