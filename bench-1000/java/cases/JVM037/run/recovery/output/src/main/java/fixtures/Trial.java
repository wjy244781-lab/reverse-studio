package fixtures;

/* JADX INFO: loaded from: input.jar:fixtures/Trial.class */
public class Trial {

    /* JADX INFO: loaded from: input.jar:fixtures/Trial$Scale.class */
    enum Scale {
        DOUBLE { // from class: fixtures.Trial.Scale.1
            @Override // fixtures.Trial.Scale
            int adjust(int x) {
                return x * 2;
            }
        },
        NEGATE { // from class: fixtures.Trial.Scale.2
            @Override // fixtures.Trial.Scale
            int adjust(int x) {
                return -x;
            }
        };

        abstract int adjust(int i);
    }

    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        for (Scale s : Scale.values()) {
            System.out.println(s.adjust(n));
        }
    }
}
