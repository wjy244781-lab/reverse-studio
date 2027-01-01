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
        int total=IntStream.rangeClosed(0,n).filter(x->x%2==1).map(x->x*x).reduce(0,Integer::sum);System.out.println(total);
    }
    
}
