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
        int[] a={n,4,-2,n*2,7,1};for(int i=1;i<a.length;i++){int v=a[i], j=i;while(j>0&&a[j-1]>v){a[j]=a[j-1];j--;}a[j]=v;}System.out.println(Arrays.toString(a));
    }
    
}
