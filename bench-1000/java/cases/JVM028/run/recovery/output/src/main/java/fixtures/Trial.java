package fixtures;

import java.util.LinkedHashMap;
import java.util.Map;

/* JADX INFO: loaded from: input.jar:fixtures/Trial.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        Map<Integer, Integer> h = new Cache();
        for (int i = 0; i <= n; i++) {
            h.put(Integer.valueOf(i % 5), Integer.valueOf(i));
            h.get(2);
        }
        System.out.println(h);
    }

    /* JADX INFO: loaded from: input.jar:fixtures/Trial$Cache.class */
    static final class Cache extends LinkedHashMap<Integer, Integer> {
        Cache() {
            super(5, 0.75f, true);
        }

        @Override // java.util.LinkedHashMap
        protected boolean removeEldestEntry(Map.Entry<Integer, Integer> x) {
            return size() > 3;
        }
    }
}
