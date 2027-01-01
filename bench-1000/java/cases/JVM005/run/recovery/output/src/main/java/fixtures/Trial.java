package fixtures;

import java.util.Arrays;

/* JADX INFO: loaded from: input.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        int[] a = new int[6];
        a[0] = n;
        a[1] = 4;
        a[2] = -2;
        a[3] = n * 2;
        a[4] = 7;
        a[5] = 1;
        for (int i = 1; i < a.length; i++) {
            int v = a[i];
            int j = i;
            while (j > 0 && a[j - 1] > v) {
                a[j] = a[j - 1];
                j--;
            }
            a[j] = v;
        }
        System.out.println(Arrays.toString(a));
    }
}
