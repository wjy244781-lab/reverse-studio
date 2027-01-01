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
        Balance b=new Balance(); b.deposit(n); b.deposit(5); System.out.println(b.total());
    }
    static class Balance{private int amount;void deposit(int n){synchronized(this){amount=total()+n;}}synchronized int total(){return amount;}}
}
