package fixtures;

/* JADX INFO: loaded from: input.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        int[] a = {-1, 2, 7, 7, 11, 15, 16};
        int l = 0;
        int r = a.length;
        while (l < r) {
            int m = (l + r) / 2;
            if (a[m] < n) {
                l = m + 1;
            } else {
                r = m;
            }
        }
        System.out.println(l);
    }
}
