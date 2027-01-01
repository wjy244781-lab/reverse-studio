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
        String name="combine";Object value=Trial.class.getDeclaredMethod(name,int.class,int.class).invoke(null,n,4); System.out.println(value);
    }
    public static int combine(int x,int y){return x*3+y;}public static String combine(String x,String y){return y+x;}
}
