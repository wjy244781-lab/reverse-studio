package fixtures;

import java.io.InputStream;
import java.nio.charset.StandardCharsets;

/* JADX INFO: loaded from: input.jar:fixtures/Trial.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        InputStream stream = Trial.class.getResourceAsStream("/data/rates.txt");
        int rate = Integer.parseInt(new String(stream.readAllBytes(), StandardCharsets.UTF_8).trim());
        stream.close();
        System.out.println(n * rate);
    }
}
