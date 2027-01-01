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
        Trial t=new Trial();t.base=n; Trial.Counter c=t.new Counter();System.out.println(c.next()+c.next());
    }
    int base;class Counter{int next(){return ++base;}}
}
