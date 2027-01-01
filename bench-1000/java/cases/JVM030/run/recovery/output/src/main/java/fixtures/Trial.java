package fixtures;

import java.util.Arrays;
import java.util.List;

/* JADX INFO: loaded from: input.jar:fixtures/Trial.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        List<Integer> q = Arrays.asList(Integer.valueOf(n), 3, 4);
        swap(q, 0, 2);
        System.out.println(q);
    }

    static <T> void swap(List<T> list, int x, int y) {
        T t = list.get(x);
        list.set(x, list.get(y));
        list.set(y, t);
    }
}
