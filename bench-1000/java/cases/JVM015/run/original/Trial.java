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
        int score=0; for(int k=0;k<3;k++){ try{score+=30/(n-k*7);}catch(ArithmeticException ex){score-=k;}finally{score++;}}System.out.println(score);
    }
    
}
