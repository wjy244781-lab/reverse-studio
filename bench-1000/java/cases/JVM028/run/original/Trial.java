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
        Map<Integer,Integer> h=new Cache();for(int i=0;i<=n;i++){h.put(i%5,i);h.get(2);} System.out.println(h);
    }
    static final class Cache extends LinkedHashMap<Integer,Integer>{Cache(){super(5,0.75f,true);}protected boolean removeEldestEntry(Map.Entry<Integer,Integer> x){return size()>3;}}
}
