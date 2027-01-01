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
        int sum=0;try(BufferedReader r=new BufferedReader(new StringReader("2\n"+n+"\n5"))){String line;while((line=r.readLine())!=null)sum+=Integer.parseInt(line);}System.out.println(sum);
    }
    
}
