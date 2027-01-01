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
        Mode mode=Mode.values()[n%3]; switch(mode){case ON:System.out.println(n);break;case OFF:System.out.println(0);break;default:System.out.println(-n);}
    }
    enum Mode {OFF,ON,PAUSED}
}
