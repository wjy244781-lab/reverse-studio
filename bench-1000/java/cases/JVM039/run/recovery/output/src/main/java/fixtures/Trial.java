package fixtures;

import java.util.function.IntSupplier;

/* JADX INFO: loaded from: input.jar:fixtures/Trial.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        final int n = Integer.parseInt(args[0]);
        IntSupplier value = new IntSupplier() { // from class: fixtures.Trial.1
            int count;

            {
                this.count = n;
            }

            @Override // java.util.function.IntSupplier
            public int getAsInt() {
                int i = this.count;
                this.count = i + 1;
                return i + n;
            }
        };
        System.out.println(value.getAsInt() + value.getAsInt());
    }
}
