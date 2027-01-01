package fixtures;

/* JADX INFO: loaded from: input.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        int[][] p = new int[6][6];
        for (int i = 1; i <= 5; i++) {
            for (int j = 1; j <= 5; j++) {
                p[i][j] = ((p[i - 1][j] + p[i][j - 1]) - p[i - 1][j - 1]) + (i * j) + n;
            }
        }
        System.out.println(((p[5][4] - p[2][4]) - p[5][1]) + p[2][1]);
    }
}
