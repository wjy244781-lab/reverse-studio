package fixtures;

/* JADX INFO: loaded from: input.jar:fixtures/Trial.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        Balance b = new Balance();
        b.deposit(n);
        b.deposit(5);
        System.out.println(b.total());
    }

    /* JADX INFO: loaded from: input.jar:fixtures/Trial$Balance.class */
    static class Balance {
        private int amount;

        Balance() {
        }

        void deposit(int n) {
            synchronized (this) {
                this.amount = total() + n;
            }
        }

        synchronized int total() {
            return this.amount;
        }
    }
}
