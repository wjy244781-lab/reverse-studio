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
        String a="kitten"+n,b="sitting0";int[][] d=new int[a.length()+1][b.length()+1];
        for(int i=0;i<=a.length();i++) for(int j=0;j<=b.length();j++){
        if(i==0||j==0)d[i][j]=i+j;
        else d[i][j]=Math.min(Math.min(d[i-1][j],d[i][j-1])+1,d[i-1][j-1]+(a.charAt(i-1)==b.charAt(j-1)?0:1));}
        System.out.println(d[a.length()][b.length()]);
    }
    
}
