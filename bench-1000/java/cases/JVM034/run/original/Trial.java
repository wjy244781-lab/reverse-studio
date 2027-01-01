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
        int cost=switch(n%5){case 0 -> 12; case 1,2 -> n*4; default -> {int tax=n/3;yield n+tax;}}; System.out.println(cost);
    }
    
}
