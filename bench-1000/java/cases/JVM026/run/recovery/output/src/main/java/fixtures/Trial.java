package fixtures;

import java.util.ArrayDeque;
import java.util.Deque;

/* JADX INFO: loaded from: input.jar:fixtures/Trial.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        Deque<Integer> q = new ArrayDeque<>();
        for (int i = 0; i <= n; i++) {
            if (i % 2 == 0) {
                q.addFirst(Integer.valueOf(i));
            } else {
                q.addLast(Integer.valueOf(i));
            }
        }
        while (!q.isEmpty()) {
            System.out.println(q.removeLast());
        }
    }
}
