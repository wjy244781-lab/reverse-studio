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
        System.out.println(new Store().fee(n));
    }
    interface Plan{default int fee(int x){return x+2;}}static class Store implements Plan{public int fee(int x){return Plan.super.fee(x)+3;}}
}
