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
        int[] p=new int[10]; for(int i=0;i<p.length;i++)p[i]=i;for(int i=0;i<n;i++){int x=root(p,i%10),y=root(p,(i*3+1)%10);if(x!=y)p[x]=y;}System.out.println(root(p,0)==root(p,4));
    }
    static int root(int[]p,int i){if(p[i]!=i)p[i]=root(p,p[i]);return p[i];}
}
