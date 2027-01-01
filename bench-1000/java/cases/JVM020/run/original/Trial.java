package fixtures;
import java.util.*;
import java.io.*;
import java.math.*;
import java.time.*;
import java.util.function.*;
import java.util.stream.*;
import java.util.concurrent.*;
import java.nio.charset.StandardCharsets;

public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        BigDecimal rate=new BigDecimal("0.875"); System.out.println(rate.multiply(BigDecimal.valueOf(n)).setScale(2,RoundingMode.HALF_EVEN).toPlainString());
    }
    
}
