package fixtures;

/* JADX INFO: loaded from: input.jar:fixtures/Trial.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        System.out.println(new Store().fee(n));
    }

    /* JADX INFO: loaded from: input.jar:fixtures/Trial$Plan.class */
    interface Plan {
        default int fee(int x) {
            return x + 2;
        }
    }

    /* JADX INFO: loaded from: input.jar:fixtures/Trial$Store.class */
    static class Store implements Plan {
        Store() {
        }

        @Override // fixtures.Trial.Plan
        public int fee(int x) {
            return super.fee(x) + 3;
        }
    }
}
