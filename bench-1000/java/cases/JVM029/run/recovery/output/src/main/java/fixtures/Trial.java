package fixtures;

/* JADX INFO: loaded from: input.jar:fixtures/Trial.class */
public class Trial {

    /* JADX INFO: loaded from: input.jar:fixtures/Trial$Rule.class */
    interface Rule {
        int rate(int i);
    }

    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        Rule r = n > 10 ? new Plus() : new Discount();
        System.out.println(r.rate(n));
    }

    /* JADX INFO: loaded from: input.jar:fixtures/Trial$Discount.class */
    static class Discount implements Rule {
        Discount() {
        }

        @Override // fixtures.Trial.Rule
        public int rate(int n) {
            return (n * 8) / 10;
        }
    }

    /* JADX INFO: loaded from: input.jar:fixtures/Trial$Plus.class */
    static class Plus implements Rule {
        Plus() {
        }

        @Override // fixtures.Trial.Rule
        public int rate(int n) {
            return n + 3;
        }
    }
}
