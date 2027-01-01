package fixtures;

/* JADX INFO: loaded from: input.jar:fixtures/Trial.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        try {
            System.out.println(amount(n));
        } catch (Quota e) {
            System.out.println(e.getCause().getMessage());
        }
    }

    /* JADX INFO: loaded from: input.jar:fixtures/Trial$Quota.class */
    static class Quota extends Exception {
        Quota(Throwable cause) {
            super(cause);
        }
    }

    static int amount(int k) throws Quota {
        if (k == 0) {
            throw new Quota(new Exception("zero"));
        }
        return 190 / k;
    }
}
