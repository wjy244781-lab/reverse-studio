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
        String s="书🌍"+n; int total=0;for(int i=0;i<s.length();){int cp=s.codePointAt(i);total+=cp;i+=Character.charCount(cp);}System.out.println(total);
    }
    
}
