package fixtures;

import java.util.Arrays;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/* JADX INFO: loaded from: input.jar:fixtures/Trial.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        String text = (String) Stream.of((Object[]) new String[]{"abc", "bac", "z" + n}).flatMap(s -> {
            return Arrays.stream(s.split(""));
        }).distinct().sorted().collect(Collectors.joining("-"));
        System.out.println(text);
    }
}
