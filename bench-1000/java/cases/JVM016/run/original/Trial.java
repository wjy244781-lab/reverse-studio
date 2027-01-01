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
        System.out.println(sum(n,1,2)+"/"+sum((long)n,1L));
    }
    static int sum(int... xs){int s=0;for(int x:xs)s+=x;return s;} static long sum(long a,long b){return a*b;}
}
