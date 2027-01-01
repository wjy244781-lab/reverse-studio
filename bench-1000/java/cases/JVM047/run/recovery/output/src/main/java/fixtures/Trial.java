package fixtures;

import java.util.stream.Collectors;
import java.util.stream.IntStream;

/* JADX INFO: loaded from: input.jar:fixtures/Trial.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        String out = (String) IntStream.range(0, n).boxed().collect(Collectors.collectingAndThen(Collectors.toList(), list -> {
            return list.size() + ":" + list.contains(4);
        }));
        System.out.println(out);
    }
}
