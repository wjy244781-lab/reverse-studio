package fixtures;

import java.util.concurrent.CompletableFuture;
import java.util.concurrent.CompletionStage;
import java.util.function.BiFunction;

/* JADX INFO: loaded from: input.jar:fixtures/Trial.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        CompletableFuture<Integer> a = CompletableFuture.supplyAsync(() -> {
            return Integer.valueOf(n * n);
        });
        CompletableFuture<Integer> b = CompletableFuture.completedFuture(Integer.valueOf(n + 1));
        System.out.println(a.thenCombine((CompletionStage) b, (BiFunction<? super Integer, ? super U, ? extends V>) (x, y) -> {
            return Integer.valueOf(x.intValue() - y.intValue());
        }).join());
    }
}
