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
        PriorityQueue<Integer> q=new PriorityQueue<>();for(int i=1;i<=n;i++){q.offer(i*i%17);if(q.size()>3)q.poll();}while(!q.isEmpty())System.out.println(q.remove());
    }
    
}
