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
        String text=Stream.of("abc","bac","z"+n).flatMap(s->Arrays.stream(s.split(""))).distinct().sorted().collect(Collectors.joining("-")); System.out.println(text);
    }
    
}
