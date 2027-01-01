package fixtures;

/* JADX INFO: loaded from: input.jar:fixtures/Trial.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        System.out.println(greater(Integer.valueOf(n), 8));
    }

    static <T extends Number & Comparable<T>> T greater(T a, T b) {
        return ((Comparable) a).compareTo(b) > 0 ? a : b;
    }
}
