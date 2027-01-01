package fixtures;

import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;

/* JADX INFO: loaded from: input.jar:fixtures/Trial.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        List<Integer> input = List.of(Integer.valueOf(n), 3);
        List<Number> output = new ArrayList<>();
        copy(input, output);
        System.out.println(output);
    }

    static <T> void copy(List<? extends T> list, List<? super T> list2) {
        Iterator<? extends T> it = list.iterator();
        while (it.hasNext()) {
            list2.add(it.next());
        }
    }
}
