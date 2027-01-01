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
        int[] d=new int[32],q=new int[32];Arrays.fill(d,-1);int front=0,end=1;q[0]=0;d[0]=0;
        while(front<end){int x=q[front++];for(int v:new int[]{x+1,x+3,x*2}){if(v>=32||d[v]>=0)continue;d[v]=d[x]+1;q[end++]=v;}}System.out.println(d[n]);
    }
    
}
