package fixtures;

import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;

/* JADX INFO: loaded from: input.jar:fixtures/Trial.class */
public class Trial {

    /* JADX INFO: loaded from: input.jar:fixtures/Trial$Label.class */
    @Retention(RetentionPolicy.RUNTIME)
    @interface Label {
        String value();
    }

    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        Label label = (Label) Book.class.getAnnotation(Label.class);
        System.out.println(label.value() + "#" + n);
    }

    /* JADX INFO: loaded from: input.jar:fixtures/Trial$Book.class */
    @Label("shelf")
    static class Book {
        Book() {
        }
    }
}
