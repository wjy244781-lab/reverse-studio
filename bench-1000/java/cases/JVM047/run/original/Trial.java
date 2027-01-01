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
        String out=IntStream.range(0,n).boxed().collect(Collectors.collectingAndThen(Collectors.toList(),list -> list.size()+":"+list.contains(4))); System.out.println(out);
    }
    
}
