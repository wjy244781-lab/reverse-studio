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
        List<String> values=new ArrayList<>(List.of("d","ccc","aa","ab",String.valueOf(n)));values.sort(Comparator.comparingInt(String::length).thenComparing(Comparator.naturalOrder())); System.out.println(values);
    }
    
}
