package fixtures;

import java.math.BigInteger;

/* JADX INFO: loaded from: input.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        BigInteger value = BigInteger.ONE;
        for (int i = 2; i <= n; i++) {
            value = value.multiply(BigInteger.valueOf(i));
        }
        System.out.println(value.toString());
    }
}
