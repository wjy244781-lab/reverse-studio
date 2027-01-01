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
        int x=21*n+63,y=7*n+21+2*(n%4); while(y!=0){ int r=x%y; x=y; y=r; } System.out.println(x);
    }
    
}
