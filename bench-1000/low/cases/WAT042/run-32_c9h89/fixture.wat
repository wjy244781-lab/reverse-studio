(module
  (memory (export "memory") 1 3) (data (i32.const 0) "\02\fc\03\07")
  (func (export "run") (param $x i32) (param $y i32) (result i32)
    (local $i i32) (local $acc i32)
    loop $term
        local.get $x local.get $acc i32.mul local.get $i i32.load8_s i32.add local.set $acc
        local.get $i i32.const 1 i32.add local.tee $i i32.const 4 i32.lt_u br_if $term
    end local.get $acc
  )
)
