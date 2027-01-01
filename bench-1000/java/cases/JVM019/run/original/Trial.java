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
        LocalDate d=LocalDate.of(2024,2,24).plusDays(n);System.out.println(d+" "+d.getDayOfWeek().getValue());
    }
    
}
