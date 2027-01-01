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
        for(Scale s:Scale.values()) System.out.println(s.adjust(n));
    }
    enum Scale{DOUBLE{int adjust(int x){return x*2;}},NEGATE{int adjust(int x){return -x;}};abstract int adjust(int x);}
}
