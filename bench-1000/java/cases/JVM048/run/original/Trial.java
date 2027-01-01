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
        CompletableFuture<Integer> a=CompletableFuture.supplyAsync(()->n*n);CompletableFuture<Integer> b=CompletableFuture.completedFuture(n+1);System.out.println(a.thenCombine(b,(x,y)->x-y).join());
    }
    
}
