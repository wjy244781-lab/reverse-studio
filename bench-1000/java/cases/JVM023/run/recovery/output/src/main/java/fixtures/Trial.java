package fixtures;

/* JADX INFO: loaded from: input.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        System.out.println(paths(n % 6, 0));
    }

    static int paths(int left, int open) {
        if (left == 0) {
            return 1;
        }
        int count = paths(left - 1, open + 1);
        if (open > 0) {
            count += paths(left, open - 1);
        }
        return count;
    }
}
