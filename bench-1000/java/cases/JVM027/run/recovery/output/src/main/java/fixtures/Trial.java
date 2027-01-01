package fixtures;

import java.util.PriorityQueue;

/* JADX INFO: loaded from: input.jar:fixtures/Trial.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        PriorityQueue<Integer> q = new PriorityQueue<>();
        for (int i = 1; i <= n; i++) {
            q.offer(Integer.valueOf((i * i) % 17));
            if (q.size() > 3) {
                q.poll();
            }
        }
        while (!q.isEmpty()) {
            System.out.println(q.remove());
        }
    }
}
