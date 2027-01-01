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
        java.util.concurrent.atomic.AtomicInteger x=new java.util.concurrent.atomic.AtomicInteger(n);boolean ok=x.compareAndSet(7,3);System.out.println(ok+":"+x.addAndGet(-2));
    }
    
}
