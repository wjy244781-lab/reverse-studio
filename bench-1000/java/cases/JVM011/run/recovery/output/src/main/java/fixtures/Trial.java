package fixtures;

/* JADX INFO: loaded from: input.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int i;
        int n = Integer.parseInt(args[0]);
        String s = "AB|BA".repeat(n);
        int state = 0;
        int count = 0;
        for (char c : s.toCharArray()) {
            switch (c) {
                case 'A':
                    i = 1;
                    break;
                case 'B':
                    if (state == 1) {
                        count++;
                    }
                    i = 2;
                    break;
                default:
                    i = 0;
                    break;
            }
            state = i;
        }
        System.out.println(count);
    }
}
