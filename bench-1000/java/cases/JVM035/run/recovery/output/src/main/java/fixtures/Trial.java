package fixtures;

/* JADX INFO: loaded from: input.jar:fixtures/Trial.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        System.out.print("id=%d\nsquare=%d\n".formatted(Integer.valueOf(n), Integer.valueOf(n * n)));
    }
}
