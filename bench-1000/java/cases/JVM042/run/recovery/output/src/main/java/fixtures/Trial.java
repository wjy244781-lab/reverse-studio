package fixtures;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

/* JADX INFO: loaded from: input.jar:fixtures/Trial.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        List<String> values = new ArrayList<>(List.of("d", "ccc", "aa", "ab", String.valueOf(n)));
        values.sort(Comparator.comparingInt((v0) -> {
            return v0.length();
        }).thenComparing(Comparator.naturalOrder()));
        System.out.println(values);
    }
}
