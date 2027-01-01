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
        List<Integer> input=List.of(n,3);List<Number> output=new ArrayList<>();copy(input,output);System.out.println(output);
    }
    static <T> void copy(List<? extends T> a,List<? super T> b){for(T x:a)b.add(x);}
}
