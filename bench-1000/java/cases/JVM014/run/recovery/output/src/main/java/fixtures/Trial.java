package fixtures;

/* JADX INFO: loaded from: input.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        int count = 0;
        loop0: for (int x = 0; x < n; x++) {
            for (int y = 0; y < 8 && y != x % 5; y++) {
                if (x + y > 20) {
                    break loop0;
                }
                count++;
            }
        }
        System.out.println(count);
    }
}
