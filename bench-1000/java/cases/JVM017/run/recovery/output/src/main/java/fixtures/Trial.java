package fixtures;

/* JADX INFO: loaded from: input.class */
public class Trial {
    public static void main(String[] args) throws Exception {
        int n = Integer.parseInt(args[0]);
        String s = "书🌍" + n;
        int total = 0;
        int iCharCount = 0;
        while (true) {
            int i = iCharCount;
            if (i >= s.length()) {
                System.out.println(total);
                return;
            } else {
                int cp = s.codePointAt(i);
                total += cp;
                iCharCount = i + Character.charCount(cp);
            }
        }
    }
}
