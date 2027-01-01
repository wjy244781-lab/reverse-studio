package fixtures;

/* JADX INFO: loaded from: input.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        int sum = 0;
        for (int i = 0; i <= n; i++) {
            sum += i * i;
            if (i >= 4) {
                sum -= (i - 4) * (i - 4);
            }
            if (i >= 3) {
                System.out.print((((double) sum) / 4.0d) + ";");
            }
        }
        System.out.println("end");
    }
}
