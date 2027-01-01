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
        Stock s=new Stock("item",n); System.out.println(s.name()+"/"+s.count());
    }
    record Stock(String name,int count){Stock{if(count<1)count=1;}}
}
