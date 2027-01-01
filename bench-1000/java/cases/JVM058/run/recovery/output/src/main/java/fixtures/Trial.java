package fixtures;

import java.util.Arrays;

/* JADX INFO: loaded from: input.jar:fixtures/Trial.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        int[] d = new int[32];
        int[] q = new int[32];
        Arrays.fill(d, -1);
        int front = 0;
        int end = 1;
        q[0] = 0;
        d[0] = 0;
        while (front < end) {
            int i = front;
            front++;
            int x = q[i];
            for (int v : new int[]{x + 1, x + 3, x * 2}) {
                if (v < 32 && d[v] < 0) {
                    d[v] = d[x] + 1;
                    int i2 = end;
                    end++;
                    q[i2] = v;
                }
            }
        }
        System.out.println(d[n]);
    }
}
