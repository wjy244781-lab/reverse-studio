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
        String s="AB|BA".repeat(n); int state=0, count=0; for(char c:s.toCharArray()) {
        switch(c) { case 'A':state=1;break;case 'B':if(state==1)count++;state=2;break;default:state=0; }
        }System.out.println(count);
    }
    
}
