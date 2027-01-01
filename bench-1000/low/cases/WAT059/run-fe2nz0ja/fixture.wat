(module
  (type $unary (func (param i32) (result i32)))
    (func $square (type $unary) local.get 0 local.get 0 i32.mul)
    (table 2 funcref) (elem (i32.const 0) $square)
  (func (export "run") (param $x i32) (param $y i32) (result i32)
    (local $index i32)
    local.get $y i32.const 1 i32.and local.tee $index table.get 0 ref.is_null
    if (result i32) local.get $x
    else local.get $x local.get $index call_indirect (type $unary) end
  )
)
