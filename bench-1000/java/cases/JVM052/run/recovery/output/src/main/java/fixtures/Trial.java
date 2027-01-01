package fixtures;

/* JADX INFO: loaded from: input.jar:fixtures/Trial.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        Object value = Trial.class.getDeclaredMethod("combine", Integer.TYPE, Integer.TYPE).invoke(null, Integer.valueOf(n), 4);
        System.out.println(value);
    }

    public static int combine(int x, int y) {
        return (x * 3) + y;
    }

    public static String combine(String x, String y) {
        return y + x;
    }
}
