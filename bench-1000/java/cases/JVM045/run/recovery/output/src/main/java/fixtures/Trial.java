package fixtures;

import java.util.stream.IntStream;

/* JADX INFO: loaded from: input.jar:fixtures/Trial.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        int total = IntStream.rangeClosed(0, n).filter(x -> {
            return x % 2 == 1;
        }).map(x2 -> {
            return x2 * x2;
        }).reduce(0, Integer::sum);
        System.out.println(total);
    }
}
