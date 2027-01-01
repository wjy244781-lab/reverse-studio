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
        int[][] edges={{0,1,n},{0,2,9},{1,2,-1},{2,3,5},{1,3,8}};int[] dist={0,1000,1000,1000};for(int round=0;round<3;round++){boolean changed=false;for(int[]e:edges){if(dist[e[0]]+e[2]<dist[e[1]]){dist[e[1]]=dist[e[0]]+e[2];changed=true;}}if(!changed)break;}System.out.println(dist[3]);
    }
    
}
