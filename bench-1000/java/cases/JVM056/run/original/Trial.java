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
        InputStream stream=Trial.class.getResourceAsStream("/data/rates.txt");int rate=Integer.parseInt(new String(stream.readAllBytes(),StandardCharsets.UTF_8).trim());stream.close();System.out.println(n*rate);
    }
    
}
