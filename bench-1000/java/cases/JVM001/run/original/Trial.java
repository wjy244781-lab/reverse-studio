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
        System.out.println(power(3,n));
    }
    static long power(long v,int k){ if(k==0)return 1; long a=power(v,k/2); return k%2==0?a*a:a*a*v; }
}
