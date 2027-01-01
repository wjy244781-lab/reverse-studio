package fixtures;

/* JADX INFO: loaded from: input.jar:fixtures/Trial.class */
public class Trial {

    /* JADX INFO: loaded from: input.jar:fixtures/Trial$Mode.class */
    enum Mode {
        OFF,
        ON,
        PAUSED
    }

    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        Mode mode = Mode.values()[n % 3];
        switch (mode) {
            case OFF:
                System.out.println(0);
                break;
            case ON:
                System.out.println(n);
                break;
            default:
                System.out.println(-n);
                break;
        }
    }
}
