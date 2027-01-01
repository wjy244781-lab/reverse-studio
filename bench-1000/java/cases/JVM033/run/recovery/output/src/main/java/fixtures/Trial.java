package fixtures;

/* JADX INFO: loaded from: input.jar:fixtures/Trial.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        Object x = n > 10 ? "Value" + n : Integer.valueOf(n);
        if (x instanceof String) {
            String s = (String) x;
            if (s.length() > 4) {
                System.out.println(s.substring(4));
                return;
            }
        }
        System.out.println(x);
    }
}
