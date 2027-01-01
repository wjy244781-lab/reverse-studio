package fixtures;

/* JADX INFO: loaded from: input.jar:fixtures/Trial.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        int[][] edges = {new int[]{0, 1, n}, new int[]{0, 2, 9}, new int[]{1, 2, -1}, new int[]{2, 3, 5}, new int[]{1, 3, 8}};
        int[] dist = new int[4];
        dist[0] = 0;
        dist[1] = 1000;
        dist[2] = 1000;
        dist[3] = 1000;
        for (int round = 0; round < 3; round++) {
            boolean changed = false;
            for (int[] e : edges) {
                if (dist[e[0]] + e[2] < dist[e[1]]) {
                    dist[e[1]] = dist[e[0]] + e[2];
                    changed = true;
                }
            }
            if (!changed) {
                break;
            }
        }
        System.out.println(dist[3]);
    }
}
