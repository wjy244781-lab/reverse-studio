package fixtures;

import java.util.Optional;

/* JADX INFO: loaded from: input.jar:fixtures/Trial.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        System.out.println(Optional.of(Integer.valueOf(n)).filter(x -> {
            return x.intValue() > 5;
        }).map(x2 -> {
            return Integer.valueOf(x2.intValue() * x2.intValue());
        }).orElseGet(() -> {
            return -1;
        }));
    }
}
