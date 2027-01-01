package fixtures;

import java.math.BigDecimal;
import java.math.RoundingMode;

/* JADX INFO: loaded from: input.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        BigDecimal rate = new BigDecimal("0.875");
        System.out.println(rate.multiply(BigDecimal.valueOf(n)).setScale(2, RoundingMode.HALF_EVEN).toPlainString());
    }
}
