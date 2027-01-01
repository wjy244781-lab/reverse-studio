package fixtures;

/* JADX INFO: loaded from: input.jar:fixtures/Trial.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int i;
        int n = Integer.parseInt(args[0]);
        switch (n % 5) {
            case 0:
                i = 12;
                break;
            case 1:
            case 2:
                i = n * 4;
                break;
            default:
                int tax = n / 3;
                i = n + tax;
                break;
        }
        int cost = i;
        System.out.println(cost);
    }
}
