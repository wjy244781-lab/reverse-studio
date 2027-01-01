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
        long[] a=new long[n+2];a[0]=1;a[1]=1;for(int i=2;i<=n;i++) a[i]=a[i-1]+a[i-2];System.out.println(a[n]);
    }
    
}
