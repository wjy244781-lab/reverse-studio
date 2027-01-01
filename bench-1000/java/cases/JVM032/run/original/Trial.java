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
        Shape s=n%2==0?new Square(n+1):new Rectangle(n,2);System.out.println(s.area());
    }
    sealed interface Shape permits Square,Rectangle{int area();}static final class Square implements Shape{int x;Square(int a){x=a;}public int area(){return x*x;}}static final class Rectangle implements Shape{int x,y;Rectangle(int a,int b){x=a;y=b;}public int area(){return x*y;}}
}
