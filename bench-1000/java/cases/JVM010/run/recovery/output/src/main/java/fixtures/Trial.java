package fixtures;

import java.util.BitSet;

/* JADX INFO: loaded from: input.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        BitSet seats = new BitSet(32);
        seats.set(2, 9);
        seats.flip(0, n);
        System.out.println(seats.cardinality() + " " + seats.nextClearBit(0));
    }
}
