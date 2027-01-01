package fixtures;

/* JADX INFO: loaded from: input.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        System.out.println(power(3L, n));
    }

    static long power(long v, int k) {
        if (k == 0) {
            return 1L;
        }
        long a = power(v, k / 2);
        return k % 2 == 0 ? a * a : a * a * v;
    }
}
