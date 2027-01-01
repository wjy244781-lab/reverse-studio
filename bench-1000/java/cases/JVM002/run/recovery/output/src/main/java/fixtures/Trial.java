package fixtures;

/* JADX INFO: loaded from: input.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        int x = (21 * n) + 63;
        int i = (7 * n) + 21 + (2 * (n % 4));
        while (true) {
            int y = i;
            if (y == 0) {
                System.out.println(x);
                return;
            } else {
                int r = x % y;
                x = y;
                i = r;
            }
        }
    }
}
