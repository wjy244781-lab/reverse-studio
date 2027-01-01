(module
  (type $t0 (func (param i32 i32) (result i32)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i32)
    local.get $p0
    i32.const 0
    i32.lt_s
    if $I0 (result i32)
      i32.const 0
    else
      local.get $p0
      i32.const 120
      i32.gt_s
      if $I1 (result i32)
        i32.const 120
      else
        local.get $p0
      end
    end)
  (export "run" (func $run)))
