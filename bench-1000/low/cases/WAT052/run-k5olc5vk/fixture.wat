(module
  
  (func (export "run") (param $x i32) (param $y i32) (result i32)
    block $other block $night block $late block $normal
        local.get $y br_table $normal $late $night $other
    end local.get $x return
    end local.get $x i32.const 3 i32.mul i32.const 2 i32.div_s return
    end local.get $x i32.const 2 i32.mul return
    end i32.const -1
  )
)
