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
        int[][] a={{1,n,2},{2,5,6},{3,9,0}};int[][] b=new int[3][3];for(int i=0;i<3;i++)for(int j=0;j<3;j++)b[j][2-i]=a[i][j];System.out.println(Arrays.deepToString(b));
    }
    
}
