package fixtures;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.DataInputStream;
import java.io.DataOutputStream;

/* JADX INFO: loaded from: input.jar:fixtures/Trial.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        DataOutputStream writer = new DataOutputStream(bytes);
        writer.writeInt(n);
        writer.writeUTF("item/" + n);
        writer.flush();
        DataInputStream reader = new DataInputStream(new ByteArrayInputStream(bytes.toByteArray()));
        System.out.println(reader.readInt() + ":" + reader.readUTF());
    }
}
