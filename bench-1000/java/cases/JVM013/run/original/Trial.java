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
        switch(n%3==0?"red":(n>10?"blue":"orange")){case "red": System.out.println(4); break;case "blue":System.out.println(9);break;default:System.out.println(13);}
    }
    
}
