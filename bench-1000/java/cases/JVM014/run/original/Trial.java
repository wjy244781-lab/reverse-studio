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
        int count=0;outer:for(int x=0;x<n;x++){ for(int y=0;y<8;y++){if(y==x%5)continue outer; if(x+y>20)break outer; count++;} }System.out.println(count);
    }
    
}
