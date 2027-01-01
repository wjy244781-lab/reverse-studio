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
        Map<String,Integer> freq=new TreeMap<>();String[] words={"box","cat","box","dog"}; for(int k=0;k<n;k++){String word=words[k%4];freq.put(word,freq.getOrDefault(word,0)+1);}System.out.println(freq);
    }
    
}
