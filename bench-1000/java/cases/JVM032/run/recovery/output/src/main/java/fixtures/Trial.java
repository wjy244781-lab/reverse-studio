package fixtures;

/* JADX INFO: loaded from: input.jar:fixtures/Trial.class */
public class Trial {

    /* JADX INFO: loaded from: input.jar:fixtures/Trial$Shape.class */
    interface Shape {
        int area();
    }

    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        Shape s = n % 2 == 0 ? new Square(n + 1) : new Rectangle(n, 2);
        System.out.println(s.area());
    }

    /* JADX INFO: loaded from: input.jar:fixtures/Trial$Rectangle.class */
    static final class Rectangle implements Shape {
        int x;
        int y;

        Rectangle(int a, int b) {
            this.x = a;
            this.y = b;
        }

        @Override // fixtures.Trial.Shape
        public int area() {
            return this.x * this.y;
        }
    }

    /* JADX INFO: loaded from: input.jar:fixtures/Trial$Square.class */
    static final class Square implements Shape {
        int x;

        Square(int a) {
            this.x = a;
        }

        @Override // fixtures.Trial.Shape
        public int area() {
            return this.x * this.x;
        }
    }
}
