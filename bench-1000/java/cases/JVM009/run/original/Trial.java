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
        int sum=0;for(int i=0;i<=n;i++){sum+=i*i;if(i>=4)sum-=(i-4)*(i-4);if(i>=3)System.out.print((sum/4.0)+";");} System.out.println("end");
    }
    
}
