package fixtures;

import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

/* JADX INFO: loaded from: input.jar:fixtures/Trial.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        Map<Integer, Long> groups = (Map) IntStream.range(0, n).boxed().collect(Collectors.groupingBy(x -> {
            return Integer.valueOf(x.intValue() % 3);
        }, TreeMap::new, Collectors.counting()));
        System.out.println(groups);
    }
}
