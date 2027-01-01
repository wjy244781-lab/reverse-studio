package fixtures;

import java.io.BufferedReader;
import java.io.StringReader;

/* JADX INFO: loaded from: input.jar:fixtures/Trial.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        int sum = 0;
        BufferedReader r = new BufferedReader(new StringReader("2\n" + n + "\n5"));
        while (true) {
            try {
                String line = r.readLine();
                if (line == null) {
                    r.close();
                    System.out.println(sum);
                    return;
                }
                sum += Integer.parseInt(line);
            } catch (Throwable th) {
                try {
                    r.close();
                } catch (Throwable th2) {
                    th.addSuppressed(th2);
                }
                throw th;
            }
        }
    }
}
