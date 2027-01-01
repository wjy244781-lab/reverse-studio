"""Separate Java source behaviors. All arguments are non-negative integers from run.py."""


def examples():
    return primary + advanced


primary = [
    (
        "递归折半求幂",
        "System.out.println(power(3,n));",
        "static long power(long v,int k){ if(k==0)return 1; long a=power(v,k/2); return k%2==0?a*a:a*a*v; }",
    ),
    (
        "欧几里得算法与循环变量",
        "int x=21*n+63,y=7*n+21+2*(n%4); while(y!=0){ int r=x%y; x=y; y=r; } System.out.println(x);",
    ),
    (
        "整数反转与符号处理",
        "int x=n*103-213,y=0; do{y=10*y+x%10; x/=10;}while(x!=0); System.out.println(y);",
    ),
    (
        "动态规划求上楼方案",
        "long[] a=new long[n+2];a[0]=1;a[1]=1;for(int i=2;i<=n;i++) a[i]=a[i-1]+a[i-2];System.out.println(a[n]);",
    ),
    (
        "插入排序和数组移位",
        "int[] a={n,4,-2,n*2,7,1};for(int i=1;i<a.length;i++){int v=a[i], j=i;while(j>0&&a[j-1]>v){a[j]=a[j-1];j--;}a[j]=v;}System.out.println(Arrays.toString(a));",
    ),
    (
        "有序数组中查找下界",
        "int[] a={-1,2,7,7,11,15,16};int l=0,r=a.length;while(l<r){int m=(l+r)/2;if(a[m]<n)l=m+1;else r=m;}System.out.println(l);",
    ),
    (
        "矩阵顺时针旋转",
        "int[][] a={{1,n,2},{2,5,6},{3,9,0}};int[][] b=new int[3][3];for(int i=0;i<3;i++)for(int j=0;j<3;j++)b[j][2-i]=a[i][j];System.out.println(Arrays.deepToString(b));",
    ),
    (
        "最大连续子数组和",
        "int[] a={1,3,0,-2,n-12,11,-8};int cur=0,best=Integer.MIN_VALUE;for(int x:a){cur=Math.max(cur+x,x);best=Math.max(best,cur);}System.out.println(best);",
    ),
    (
        "滚动窗口平均值",
        'int sum=0;for(int i=0;i<=n;i++){sum+=i*i;if(i>=4)sum-=(i-4)*(i-4);if(i>=3)System.out.print((sum/4.0)+";");} System.out.println("end");',
    ),
    (
        "位集表示座位预订",
        'BitSet seats=new BitSet(32); seats.set(2,9); seats.flip(0,n); System.out.println(seats.cardinality()+" "+seats.nextClearBit(0));',
    ),
    (
        "有限状态机处理分隔符",
        """String s="AB|BA".repeat(n); int state=0, count=0; for(char c:s.toCharArray()) {
        switch(c) { case 'A':state=1;break;case 'B':if(state==1)count++;state=2;break;default:state=0; }
        }System.out.println(count);""",
    ),
    (
        "稀疏 switch 路由",
        """switch(n*1000){ case 0:System.out.println("empty");break;case 7000:System.out.println("prime");break;case 41000:System.out.println("bulk");break;default:System.out.println("other");}""",
    ),
    (
        "字符串 switch 分类",
        """switch(n%3==0?"red":(n>10?"blue":"orange")){case "red": System.out.println(4); break;case "blue":System.out.println(9);break;default:System.out.println(13);}""",
    ),
    (
        "带标签循环筛选坐标",
        """int count=0;outer:for(int x=0;x<n;x++){ for(int y=0;y<8;y++){if(y==x%5)continue outer; if(x+y>20)break outer; count++;} }System.out.println(count);""",
    ),
    (
        "异常捕获与 finally 计数",
        """int score=0; for(int k=0;k<3;k++){ try{score+=30/(n-k*7);}catch(ArithmeticException ex){score-=k;}finally{score++;}}System.out.println(score);""",
    ),
    (
        "可变参数与方法重载",
        """System.out.println(sum(n,1,2)+"/"+sum((long)n,1L));""",
        """static int sum(int... xs){int s=0;for(int x:xs)s+=x;return s;} static long sum(long a,long b){return a*b;}""",
    ),
    (
        "Unicode 码点遍历",
        """String s="书🌍"+n; int total=0;for(int i=0;i<s.length();){int cp=s.codePointAt(i);total+=cp;i+=Character.charCount(cp);}System.out.println(total);""",
    ),
    (
        "正则捕获组交换",
        r"""String s="A:"+n+",B:"+(n*3);System.out.println(s.replaceAll("([A-Z]):(\\d+)","$2=$1"));""",
    ),
    (
        "日期跨月与周序号",
        """LocalDate d=LocalDate.of(2024,2,24).plusDays(n);System.out.println(d+" "+d.getDayOfWeek().getValue());""",
    ),
    (
        "金额舍入与精度",
        """BigDecimal rate=new BigDecimal("0.875"); System.out.println(rate.multiply(BigDecimal.valueOf(n)).setScale(2,RoundingMode.HALF_EVEN).toPlainString());""",
    ),
    (
        "大整数阶乘",
        """BigInteger value=BigInteger.ONE;for(int i=2;i<=n;i++)value=value.multiply(BigInteger.valueOf(i));System.out.println(value.toString());""",
    ),
    (
        "编辑距离二维表",
        """String a="kitten"+n,b="sitting0";int[][] d=new int[a.length()+1][b.length()+1];
        for(int i=0;i<=a.length();i++) for(int j=0;j<=b.length();j++){
        if(i==0||j==0)d[i][j]=i+j;
        else d[i][j]=Math.min(Math.min(d[i-1][j],d[i][j-1])+1,d[i-1][j-1]+(a.charAt(i-1)==b.charAt(j-1)?0:1));}
        System.out.println(d[a.length()][b.length()]);""",
    ),
    (
        "递归生成合法括号",
        """System.out.println(paths(n%6,0));""",
        """static int paths(int left,int open){if(left==0)return 1; int count=paths(left-1,open+1);if(open>0)count+=paths(left,open-1);return count;}""",
    ),
    (
        "前缀和与矩形区域",
        """int[][] p=new int[6][6];for(int i=1;i<=5;i++)for(int j=1;j<=5;j++)p[i][j]=p[i-1][j]+p[i][j-1]-p[i-1][j-1]+i*j+n;System.out.println(p[5][4]-p[2][4]-p[5][1]+p[2][1]);""",
    ),
]
advanced = [
    (
        "有序映射统计词频",
        """Map<String,Integer> freq=new TreeMap<>();String[] words={"box","cat","box","dog"}; for(int k=0;k<n;k++){String word=words[k%4];freq.put(word,freq.getOrDefault(word,0)+1);}System.out.println(freq);""",
    ),
    (
        "双端队列反转洗牌",
        """Deque<Integer> q=new ArrayDeque<>();for(int i=0;i<=n;i++){if(i%2==0)q.addFirst(i);else q.addLast(i);}while(!q.isEmpty())System.out.println(q.removeLast());""",
    ),
    (
        "优先队列取最大三项",
        """PriorityQueue<Integer> q=new PriorityQueue<>();for(int i=1;i<=n;i++){q.offer(i*i%17);if(q.size()>3)q.poll();}while(!q.isEmpty())System.out.println(q.remove());""",
    ),
    (
        "访问顺序缓存淘汰",
        """Map<Integer,Integer> h=new Cache();for(int i=0;i<=n;i++){h.put(i%5,i);h.get(2);} System.out.println(h);""",
        """static final class Cache extends LinkedHashMap<Integer,Integer>{Cache(){super(5,0.75f,true);}protected boolean removeEldestEntry(Map.Entry<Integer,Integer> x){return size()>3;}}""",
    ),
    (
        "接口分派与多态费率",
        """Rule r=n>10?new Plus():new Discount(); System.out.println(r.rate(n));""",
        """interface Rule{int rate(int n);}static class Plus implements Rule{public int rate(int n){return n+3;}}static class Discount implements Rule{public int rate(int n){return n*8/10;}}""",
    ),
    (
        "泛型方法交换列表项",
        """List<Integer> q=Arrays.asList(n,3,4); swap(q,0,2);System.out.println(q);""",
        """static <T> void swap(List<T> a,int x,int y){T tmp=a.get(x);a.set(x,a.get(y));a.set(y,tmp);}""",
    ),
    (
        "记录类与构造参数校验",
        """Stock s=new Stock("item",n); System.out.println(s.name()+"/"+s.count());""",
        """record Stock(String name,int count){Stock{if(count<1)count=1;}}""",
    ),
    (
        "密封接口与形状层次",
        """Shape s=n%2==0?new Square(n+1):new Rectangle(n,2);System.out.println(s.area());""",
        """sealed interface Shape permits Square,Rectangle{int area();}static final class Square implements Shape{int x;Square(int a){x=a;}public int area(){return x*x;}}static final class Rectangle implements Shape{int x,y;Rectangle(int a,int b){x=a;y=b;}public int area(){return x*y;}}""",
    ),
    (
        "类型模式匹配和短路",
        """Object x=n>10?"Value"+n:Integer.valueOf(n); if(x instanceof String s&&s.length()>4)System.out.println(s.substring(4));else System.out.println(x);""",
    ),
    (
        "带 yield 的 switch 表达式",
        """int cost=switch(n%5){case 0 -> 12; case 1,2 -> n*4; default -> {int tax=n/3;yield n+tax;}}; System.out.println(cost);""",
    ),
    (
        "文本块与格式化字符串",
        '''String text="""
        id=%d
        square=%d
        """;
        System.out.print(text.formatted(n,n*n));''',
    ),
    (
        "枚举映射与分支",
        """Mode mode=Mode.values()[n%3]; switch(mode){case ON:System.out.println(n);break;case OFF:System.out.println(0);break;default:System.out.println(-n);}""",
        """enum Mode {OFF,ON,PAUSED}""",
    ),
    (
        "常量专有枚举方法",
        """for(Scale s:Scale.values()) System.out.println(s.adjust(n));""",
        """enum Scale{DOUBLE{int adjust(int x){return x*2;}},NEGATE{int adjust(int x){return -x;}};abstract int adjust(int x);}""",
    ),
    (
        "非静态内部类捕获外层状态",
        """Trial t=new Trial();t.base=n; Trial.Counter c=t.new Counter();System.out.println(c.next()+c.next());""",
        """int base;class Counter{int next(){return ++base;}}""",
    ),
    (
        "匿名类捕获本地变量",
        """IntSupplier value=new IntSupplier(){int count=n; public int getAsInt(){return count++ + n;}};System.out.println(value.getAsInt()+value.getAsInt());""",
    ),
    (
        "多重泛型约束与比较",
        """System.out.println(greater(n,8));""",
        """static <T extends Number & Comparable<T>> T greater(T a,T b){return a.compareTo(b)>0?a:b;}""",
    ),
    (
        "通配符逆变与协变拷贝",
        """List<Integer> input=List.of(n,3);List<Number> output=new ArrayList<>();copy(input,output);System.out.println(output);""",
        """static <T> void copy(List<? extends T> a,List<? super T> b){for(T x:a)b.add(x);}""",
    ),
    (
        "复合比较器和方法引用",
        """List<String> values=new ArrayList<>(List.of("d","ccc","aa","ab",String.valueOf(n)));values.sort(Comparator.comparingInt(String::length).thenComparing(Comparator.naturalOrder())); System.out.println(values);""",
    ),
    (
        "Stream 分组与计数器",
        """Map<Integer,Long> groups=IntStream.range(0,n).boxed().collect(Collectors.groupingBy(x->x%3,TreeMap::new,Collectors.counting()));System.out.println(groups);""",
    ),
    (
        "Optional 链式映射及惰性回退",
        """System.out.println(Optional.of(n).filter(x->x>5).map(x->x*x).orElseGet(()->-1));""",
    ),
    (
        "整数流过滤与归约",
        """int total=IntStream.rangeClosed(0,n).filter(x->x%2==1).map(x->x*x).reduce(0,Integer::sum);System.out.println(total);""",
    ),
    (
        "扁平化字符流去重",
        """String text=Stream.of("abc","bac","z"+n).flatMap(s->Arrays.stream(s.split(""))).distinct().sorted().collect(Collectors.joining("-")); System.out.println(text);""",
    ),
    (
        "流式收集器累积再转换",
        """String out=IntStream.range(0,n).boxed().collect(Collectors.collectingAndThen(Collectors.toList(),list -> list.size()+":"+list.contains(4))); System.out.println(out);""",
    ),
    (
        "异步任务组合与等待",
        """CompletableFuture<Integer> a=CompletableFuture.supplyAsync(()->n*n);CompletableFuture<Integer> b=CompletableFuture.completedFuture(n+1);System.out.println(a.thenCombine(b,(x,y)->x-y).join());""",
    ),
    (
        "同步块和重入调用",
        """Balance b=new Balance(); b.deposit(n); b.deposit(5); System.out.println(b.total());""",
        """static class Balance{private int amount;void deposit(int n){synchronized(this){amount=total()+n;}}synchronized int total(){return amount;}}""",
    ),
    (
        "原子更新与条件交换",
        """java.util.concurrent.atomic.AtomicInteger x=new java.util.concurrent.atomic.AtomicInteger(n);boolean ok=x.compareAndSet(7,3);System.out.println(ok+":"+x.addAndGet(-2));""",
    ),
    (
        "运行时保留注解与反射读取",
        """Label label=Book.class.getAnnotation(Label.class);System.out.println(label.value()+"#"+n);""",
        """@java.lang.annotation.Retention(java.lang.annotation.RetentionPolicy.RUNTIME) @interface Label{String value();}@Label("shelf") static class Book{}""",
    ),
    (
        "按签名反射调用重载方法",
        """String name="combine";Object value=Trial.class.getDeclaredMethod(name,int.class,int.class).invoke(null,n,4); System.out.println(value);""",
        """public static int combine(int x,int y){return x*3+y;}public static String combine(String x,String y){return y+x;}""",
    ),
    (
        "自动关闭资源与逐行解析",
        r"""int sum=0;try(BufferedReader r=new BufferedReader(new StringReader("2\n"+n+"\n5"))){String line;while((line=r.readLine())!=null)sum+=Integer.parseInt(line);}System.out.println(sum);""",
    ),
    (
        "自定义受检异常与异常链",
        """try{System.out.println(amount(n));}catch(Quota e){System.out.println(e.getCause().getMessage());}""",
        """static int amount(int k)throws Quota{if(k==0)throw new Quota(new Exception("zero"));return 190/k;}static class Quota extends Exception{Quota(Throwable cause){super(cause);}}""",
    ),
    (
        "接口默认方法与显式父调用",
        """System.out.println(new Store().fee(n));""",
        """interface Plan{default int fee(int x){return x+2;}}static class Store implements Plan{public int fee(int x){return Plan.super.fee(x)+3;}}""",
    ),
    (
        "JAR 内嵌资源与流读取",
        """InputStream stream=Trial.class.getResourceAsStream("/data/rates.txt");int rate=Integer.parseInt(new String(stream.readAllBytes(),StandardCharsets.UTF_8).trim());stream.close();System.out.println(n*rate);""",
    ),
    (
        "内存数据流读写与类型转换",
        """ByteArrayOutputStream bytes=new ByteArrayOutputStream();DataOutputStream writer=new DataOutputStream(bytes);writer.writeInt(n);writer.writeUTF("item/"+n);writer.flush();DataInputStream reader=new DataInputStream(new ByteArrayInputStream(bytes.toByteArray()));System.out.println(reader.readInt()+":"+reader.readUTF());""",
    ),
    (
        "广度优先遍历求最短步数",
        """int[] d=new int[32],q=new int[32];Arrays.fill(d,-1);int front=0,end=1;q[0]=0;d[0]=0;
        while(front<end){int x=q[front++];for(int v:new int[]{x+1,x+3,x*2}){if(v>=32||d[v]>=0)continue;d[v]=d[x]+1;q[end++]=v;}}System.out.println(d[n]);""",
    ),
    (
        "并查集压缩路径与合并",
        """int[] p=new int[10]; for(int i=0;i<p.length;i++)p[i]=i;for(int i=0;i<n;i++){int x=root(p,i%10),y=root(p,(i*3+1)%10);if(x!=y)p[x]=y;}System.out.println(root(p,0)==root(p,4));""",
        """static int root(int[]p,int i){if(p[i]!=i)p[i]=root(p,p[i]);return p[i];}""",
    ),
    (
        "多轮松弛求有向图最短路",
        """int[][] edges={{0,1,n},{0,2,9},{1,2,-1},{2,3,5},{1,3,8}};int[] dist={0,1000,1000,1000};for(int round=0;round<3;round++){boolean changed=false;for(int[]e:edges){if(dist[e[0]]+e[2]<dist[e[1]]){dist[e[1]]=dist[e[0]]+e[2];changed=true;}}if(!changed)break;}System.out.println(dist[3]);""",
    ),
]
