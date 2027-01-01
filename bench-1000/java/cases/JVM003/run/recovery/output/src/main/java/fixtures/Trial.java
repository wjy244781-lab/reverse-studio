package fixtures;

/* JADX INFO: loaded from: input.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        int x = (n * 103) - 213;
        int y = 0;
        do {
            y = (10 * y) + (x % 10);
            x /= 10;
        } while (x != 0);
        System.out.println(y);
    }
}
