package fixtures;

import java.util.Objects;

/* JADX INFO: loaded from: input.jar:fixtures/Trial.class */
public class Trial {
    int base;

    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        Trial t = new Trial();
        t.base = n;
        Objects.requireNonNull(t);
        Counter c = t.new Counter();
        System.out.println(c.next() + c.next());
    }

    /* JADX INFO: loaded from: input.jar:fixtures/Trial$Counter.class */
    class Counter {
        Counter() {
        }

        int next() {
            Trial trial = Trial.this;
            int i = trial.base + 1;
            trial.base = i;
            return i;
        }
    }
}
