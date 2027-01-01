package fixtures;
import java.util.*;
import java.io.*;
import java.math.*;
import java.time.*;
import java.util.function.*;
import java.util.stream.*;
import java.util.concurrent.*;
import java.nio.charset.StandardCharsets;

public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        ByteArrayOutputStream bytes=new ByteArrayOutputStream();DataOutputStream writer=new DataOutputStream(bytes);writer.writeInt(n);writer.writeUTF("item/"+n);writer.flush();DataInputStream reader=new DataInputStream(new ByteArrayInputStream(bytes.toByteArray()));System.out.println(reader.readInt()+":"+reader.readUTF());
    }
    
}
