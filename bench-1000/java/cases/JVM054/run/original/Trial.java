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
        try{System.out.println(amount(n));}catch(Quota e){System.out.println(e.getCause().getMessage());}
    }
    static int amount(int k)throws Quota{if(k==0)throw new Quota(new Exception("zero"));return 190/k;}static class Quota extends Exception{Quota(Throwable cause){super(cause);}}
}
