(module
  (type $t0 (func (param i32 i32) (result i32)))
  (func $run (type $t0) (param $p0 i32) (param $p1 i32) (result i32)
    block $B0
      block $B1
        block $B2
          block $B3
            local.get $p1
            br_table $B3 $B2 $B1 $B0
          end
          local.get $p0
          return
        end
        local.get $p0
        i32.const 3
        i32.mul
        i32.const 2
        i32.div_s
        return
      end
      local.get $p0
      i32.const 2
      i32.mul
      return
    end
    i32.const -1)
  (export "run" (func $run)))
