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
        switch(n*1000){ case 0:System.out.println("empty");break;case 7000:System.out.println("prime");break;case 41000:System.out.println("bulk");break;default:System.out.println("other");}
    }
    
}
