package fixtures;

/* JADX INFO: loaded from: input.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int i;
        int n = Integer.parseInt(args[0]);
        int score = 0;
        for (int k = 0; k < 3; k++) {
            try {
                try {
                    i = score + (30 / (n - (k * 7)));
                } catch (ArithmeticException e) {
                    i = score - k;
                }
                int score2 = i;
                score = score2 + 1;
            } catch (Throwable th) {
                int i2 = score + 1;
                throw th;
            }
        }
        System.out.println(score);
    }
}
