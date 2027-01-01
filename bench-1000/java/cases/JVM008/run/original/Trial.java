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
        int[] a={1,3,0,-2,n-12,11,-8};int cur=0,best=Integer.MIN_VALUE;for(int x:a){cur=Math.max(cur+x,x);best=Math.max(best,cur);}System.out.println(best);
    }
    
}
