package fixtures;

import java.time.LocalDate;

/* JADX INFO: loaded from: input.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        LocalDate d = LocalDate.of(2024, 2, 24).plusDays(n);
        System.out.println(String.valueOf(d) + " " + d.getDayOfWeek().getValue());
    }
}
