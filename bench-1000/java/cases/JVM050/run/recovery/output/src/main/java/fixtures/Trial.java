package fixtures;

import java.util.concurrent.atomic.AtomicInteger;

/* JADX INFO: loaded from: input.jar:fixtures/Trial.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        AtomicInteger x = new AtomicInteger(n);
        boolean ok = x.compareAndSet(7, 3);
        System.out.println(ok + ":" + x.addAndGet(-2));
    }
}
