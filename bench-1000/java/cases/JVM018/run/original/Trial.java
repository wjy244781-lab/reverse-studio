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
        String s="A:"+n+",B:"+(n*3);System.out.println(s.replaceAll("([A-Z]):(\\d+)","$2=$1"));
    }
    
}
