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
        Rule r=n>10?new Plus():new Discount(); System.out.println(r.rate(n));
    }
    interface Rule{int rate(int n);}static class Plus implements Rule{public int rate(int n){return n+3;}}static class Discount implements Rule{public int rate(int n){return n*8/10;}}
}
