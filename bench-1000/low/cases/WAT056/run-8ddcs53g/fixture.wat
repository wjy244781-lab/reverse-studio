(module
  
    (func $odd (param i32)(result i32) local.get 0 i32.eqz
        if (result i32) i32.const 0 else local.get 0 i32.const 1 i32.sub call $even end)
    (func $even (param i32)(result i32) local.get 0 i32.eqz
        if (result i32) i32.const 1 else local.get 0 i32.const 1 i32.sub call $odd end)
  (func (export "run") (param $x i32) (param $y i32) (result i32)
    local.get $x i32.const 63 i32.and call $even
  )
)
