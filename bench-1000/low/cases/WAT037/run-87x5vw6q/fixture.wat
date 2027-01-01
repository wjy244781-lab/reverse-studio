(module
  (memory (export "memory") 1 3)
  (func (export "run") (param $x i32) (param $y i32) (result i32)
    (local $index i32) (local $count i32)
    local.get $x i32.const 15 i32.and i32.const 2 i32.shl local.tee $index
    local.get $index i32.load i32.const 1 i32.add local.tee $count i32.store local.get $count
  )
)
