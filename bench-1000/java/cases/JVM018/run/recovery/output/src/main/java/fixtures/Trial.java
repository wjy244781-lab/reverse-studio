package fixtures;

/* JADX INFO: loaded from: input.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        String s = "A:" + n + ",B:" + (n * 3);
        System.out.println(s.replaceAll("([A-Z]):(\\d+)", "$2=$1"));
    }
}
