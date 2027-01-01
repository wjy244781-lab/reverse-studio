package fixtures;

import java.util.Map;
import java.util.TreeMap;

/* JADX INFO: loaded from: input.jar:fixtures/Trial.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        Map<String, Integer> freq = new TreeMap<>();
        String[] words = {"box", "cat", "box", "dog"};
        for (int k = 0; k < n; k++) {
            String word = words[k % 4];
            freq.put(word, Integer.valueOf(freq.getOrDefault(word, 0).intValue() + 1));
        }
        System.out.println(freq);
    }
}
