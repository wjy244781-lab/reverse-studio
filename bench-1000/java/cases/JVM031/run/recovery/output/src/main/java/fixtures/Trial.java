package fixtures;

import java.lang.invoke.MethodHandles;
import java.lang.invoke.MethodType;
import java.lang.runtime.ObjectMethods;

/* JADX INFO: loaded from: input.jar:fixtures/Trial.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        Stock s = new Stock("item", n);
        System.out.println(s.name() + "/" + s.count());
    }

    /* JADX INFO: loaded from: input.jar:fixtures/Trial$Stock.class */
    static final class Stock extends Record {
        private final String name;
        private final int count;

        Stock(String name, int count) {
            count = count < 1 ? 1 : count;
            this.name = name;
            this.count = count;
        }

        @Override // java.lang.Record
        public final String toString() {
            return (String) ObjectMethods.bootstrap(MethodHandles.lookup(), "toString", MethodType.methodType(String.class, Stock.class), Stock.class, "name;count", "FIELD:Lfixtures/Trial$Stock;->name:Ljava/lang/String;", "FIELD:Lfixtures/Trial$Stock;->count:I").dynamicInvoker().invoke(this) /* invoke-custom */;
        }

        @Override // java.lang.Record
        public final int hashCode() {
            return (int) ObjectMethods.bootstrap(MethodHandles.lookup(), "hashCode", MethodType.methodType(Integer.TYPE, Stock.class), Stock.class, "name;count", "FIELD:Lfixtures/Trial$Stock;->name:Ljava/lang/String;", "FIELD:Lfixtures/Trial$Stock;->count:I").dynamicInvoker().invoke(this) /* invoke-custom */;
        }

        @Override // java.lang.Record
        public final boolean equals(Object o) {
            return (boolean) ObjectMethods.bootstrap(MethodHandles.lookup(), "equals", MethodType.methodType(Boolean.TYPE, Stock.class, Object.class), Stock.class, "name;count", "FIELD:Lfixtures/Trial$Stock;->name:Ljava/lang/String;", "FIELD:Lfixtures/Trial$Stock;->count:I").dynamicInvoker().invoke(this, o) /* invoke-custom */;
        }

        public String name() {
            return this.name;
        }

        public int count() {
            return this.count;
        }
    }
}
