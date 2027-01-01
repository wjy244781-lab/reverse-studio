package fixtures;

/* JADX INFO: loaded from: input.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        String str;
        int n = Integer.parseInt(args[0]);
        if (n % 3 == 0) {
            str = "red";
        } else {
            str = n > 10 ? "blue" : "orange";
        }
        switch (str) {
            case "red":
                System.out.println(4);
                break;
            case "blue":
                System.out.println(9);
                break;
            default:
                System.out.println(13);
                break;
        }
    }
}
