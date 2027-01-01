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
        Object x=n>10?"Value"+n:Integer.valueOf(n); if(x instanceof String s&&s.length()>4)System.out.println(s.substring(4));else System.out.println(x);
    }
    
}
