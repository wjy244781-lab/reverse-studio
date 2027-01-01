package fixtures;

/* JADX INFO: loaded from: input.jar:fixtures/Trial.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        int[] p = new int[10];
        for (int i = 0; i < p.length; i++) {
            p[i] = i;
        }
        for (int i2 = 0; i2 < n; i2++) {
            int x = root(p, i2 % 10);
            int y = root(p, ((i2 * 3) + 1) % 10);
            if (x != y) {
                p[x] = y;
            }
        }
        System.out.println(root(p, 0) == root(p, 4));
    }

    static int root(int[] p, int i) {
        if (p[i] != i) {
            p[i] = root(p, p[i]);
        }
        return p[i];
    }
}
