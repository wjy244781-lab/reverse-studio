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
        List<Integer> q=Arrays.asList(n,3,4); swap(q,0,2);System.out.println(q);
    }
    static <T> void swap(List<T> a,int x,int y){T tmp=a.get(x);a.set(x,a.get(y));a.set(y,tmp);}
}
