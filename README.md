# Reverse Studio

Windows 本地源码恢复工作台。双击 **Start.cmd**，浏览器会打开 http://127.0.0.1:8731 。保留命令行窗口即可持续使用，在该窗口按 Ctrl+C 可以停止服务。首次打开会载入随附的 TypeScript 示例。

## 使用

1. 点击「导入文件」或拖入文件。可以批量选择，每个输入各自生成一个工程。JavaScript 和同名的 `.map` 可一起导入。
2. 从左侧切换文件，在「原始」「恢复」「对照」中查看输入与输出。二进制输入提供十六进制预览。
3. 在编辑器内按 Ctrl+F 搜索，按 Ctrl+S 保存。切换文件、导入新项目、验证和导出时也会保存。首次修改前的副本位于对应记录的 `baseline/`。
4. 「调用关系」可以按函数或文件名筛选，并跳到定义。静态名称匹配可能遇到重载、别名或动态调用。原生分析另有按地址记录的 `analysis/functions.json`。
5. 点击「验证工程」查看语法或编译诊断，点击右上方「导出工程」获得源码、资源和 `recovery-report.json`。从「恢复记录」重新进入历史项目。

| 输入 | 主要产物 | 可执行的检查 |
| --- | --- | --- |
| JS、TS、JSX、TSX、Source Map | 从 v3 映射的 sourcesContent 提取文件，或用 Babel 和 Prettier 静态化简、排版 | Babel 语法解析 |
| CPython .pyc、PyInstaller | Python 源码、可单独恢复的函数、字节码反汇编 | 使用匹配的解释器重编译，对照指令、常量、闭包与异常表。在 CPython 3.13 上可用栈和控制流重新构造候选源码。通过独立检查的函数见 `analysis/*.functions.py.txt` |
| CLASS、JAR、DEX、APK | JADX 恢复的 Java、资源和 Gradle 工程骨架 | 使用 JDK 基础库和 javac 检查 Java 源码 |
| .NET EXE、DLL | ILSpy 生成的 C# 和 .csproj | 使用本机 C# 编译器和 .NET Framework 基础引用 |
| 原生 PE、ELF、Mach-O | C 伪代码、反汇编、导入导出表和函数关系。部分 Windows x64 DLL 可生成含共享头文件的 C 工程 | 对生成的 DLL 工程重新编译，并核对导出名与序号。调用行为需要用原库及已知输入验证 |
| WASM | WAT、伪代码、C 和头文件 | WAT 重组及原始字节对比，C 需要匹配的 wasm-rt |

「恢复完成」表示对应引擎产出了源码或可重组的中间表示。验证范围见表格。完整 Android 构建、外部依赖、源码原名和行为等价性需要结合原始项目确认。复杂控制流可能只能部分还原。

CPython 3.13 可依据字节码的跳转、栈操作与异常表恢复循环、推导式、生成器、装饰器、闭包和部分模式匹配。Windows x64 DLL 可结合机器指令核对倍宽乘法、栈参数及指针写入宽度。样例输入、原程序与重建程序的运行对照见 [Python 与原生 DLL 恢复报告](bench-1000/优化复测.md)。

## 联合恢复 EXE、DLL 和项目目录

1. 点「联合恢复」并选择程序所在文件夹，或将文件夹拖到工作台。若只需几个文件，可在弹窗内点「选择多个文件」。保留子目录有助于区分同名库。导入前可展开文件清单。
2. 选入口，例如 `App.exe`。默认恢复全部模块，适合包含插件的目录。「仅入口及其直接、间接依赖」沿静态引用递归选择模块。「仅分析依赖关系」只生成报告。混合目录可勾选「包含 JS、TS、Python 脚本」。
3. 在「模块关系」中查看依赖、被引用方与待处理项。展开调用可尝试跳到调用方或被调用方的源码。重名方法可能需要人工定位。切到「对照」查看对应的原始输入，点「验证工程」检查可编译部分。
4. 发现缺少 DLL 或脚本时，在「运行说明」或「模块关系」中点「补充依赖」。可以添加单个文件、整个目录，或只改入口和范围。添加文件夹时导入的是文件夹内的内容。例如要补 `lib/helper.py`，先在「添加到」填写 `lib`，再选择 `helper.py`。同路径文件可在提交前撤销替换。已导入的文件可以直接沿用。仅有依赖报告时，点「恢复源码」即可选范围。
5. 导出 ZIP。各模块位于 `modules/`，普通脚本在 `scripts/` 保留相对路径。选择合并资源时，支持的配置、图片等会按原目录放进 `Resources/`。请核对运行时放置位置及配置中的私密数据。完整依赖图与待复核项分别保存在 `Reports/dependency-graph.json` 和 `Reports/missing-dependencies.json`。

重新恢复会新建记录，保留原工程。工作台会先保存编辑，再核对原始输入、模块内相对路径和修改前的内容。三者相符时迁移源码和资源修改。仅文件名相同、模块被排除或输入内容发生变化时，相关编辑留在原记录，提示和 `recovery-report.json` 的 `rebuild.conflicts` 会列出需要核对的文件。普通脚本重新恢复时会按已编辑的导入语句分析本地依赖。

| 类型 | 联合恢复的范围 |
| --- | --- |
| .NET | 从程序集引用、调用信息与 P/Invoke 建立关系。按程序集名称、版本和所在目录匹配。同名且匹配的 PDB 可用于还原局部变量名。为成功恢复的 C# 工程生成 `Recovered.sln`，以相对路径连接各个 `.csproj`。验证时按引用顺序用本机编译器编译源码。 |
| 原生程序 | 解析 PE、ELF、Mach-O 的库依赖与符号。在部分 x86/x64 PE 中可定位跨模块调用。可分别查看各模块的反汇编和 C 伪代码。符合条件的 Windows x64 DLL 另有 `native-project/` 源码工程，构建检查或未生成原因记录在模块的 `analysis/native-project.json`。 |
| Java | 按 CLASS 中的类引用和 JAR 清单关联模块。根目录的 Gradle 工程汇集恢复出的 Java 源码，检查使用 `javac` 联合编译。APK 和 DEX 单独处理。 |
| 脚本 | 解析 Python 的本地导入，以及 JS、TS 的相对路径导入、再导出与部分字面量加载。脚本依赖分析单文件最多 1 MiB，共 16 MiB。Source Map 含源码时按映射另行恢复。 |

系统库与框架引用按名称分类，动态加载、反射、插件发现、第三方包和版本兼容性需人工复核。若缺 DLL，可补齐后重新导入。验证不执行输入程序，也不运行导入的构建脚本。编译通过不能保证与原程序行为一致。

联合导入上限为 256 个代码模块、10,000 个文件，单文件 256 MiB，合计 1 GiB。联合恢复的基础时限为 20 分钟，原生分析的附加预算见「本地数据与限制」。大型目录可先仅分析依赖，再选取需要的文件。可查看 [三模块 C# 示例工程及报告](demo/Joint-Recovery-Example.zip)。

## 一键启动与结果对比

恢复或转换后，点右侧「运行说明」查看入口、工具要求和依赖提示。点「导出带启动脚本的工程」，完整解压 ZIP，保留 `.studio/`。确认源码和依赖可信后，在 Windows 双击 `run.cmd`，或在 Shell 中运行 `sh run.sh`。终端启动时可在脚本后追加参数。可直接试用 [三模块启动示例](demo/Runnable-Order.zip)，预期输出为 `14`。

启动脚本需要 Python 3.10 或更高版本。它从源码构建，在工程内的 `.runtime/app/` 运行，保留程序写入的配置与数据。增加文件或改变入口时，请重新导出。ZIP 包含启动逻辑和清单，各平台的解释器、SDK 和编译器由本机提供。

.NET、Java、C 和 C++ 再次启动时会校验清单、源码、已跟踪的构建资源、工具环境和编译结果。内容未变时复用上次构建，修改源码或编译产物损坏后自动重建。外部头文件、系统库和自定义工具链不一定都能跟踪。需要强制重建时，先退出程序，再删除 `.runtime/build.json` 并启动。

| 工程类型 | 运行条件与范围 |
| --- | --- |
| .NET 与 C# | 使用本机 Roslyn 或 .NET SDK 按引用顺序编译，加载相应的 .NET 运行时。依赖 Windows 桌面框架的程序请在 Windows 运行。 |
| Java | JDK 17 或更高版本。编译入口及其依赖模块，按入口类启动，保留 Java 资源路径。 |
| Python | 含 venv 的 Python。按依赖清单在 `.runtime/` 中创建虚拟环境，支持已恢复出入口的 PyInstaller 工程。 |
| JavaScript、TypeScript | Node.js 24 及 npm。面向可在 Node.js 中运行的脚本。浏览器或 Electron 项目还需对应的宿主环境。 |
| C、C++ 源码 | 带有 main 函数，使用 GCC、Clang 或 MSVC 与 Windows SDK 编译。 |
| Windows x64 DLL 恢复工程 | 在 Windows 安装 Python 3.10+、Visual Studio C++ 工具和 Windows SDK 后，运行导出的 `native-project/build.cmd`。产物位于 `native-project/bin/recovered.dll`，由调用方加载。 |

脚本联合恢复时勾选「合并配置与资源」，可保留程序目录根部的 `requirements.txt` 或 `package.json`。带有依赖的工程在首次准备或清单变化后可能联网。Python 支持常规包名和版本约束，使用二进制发行包。Node.js 安装 dependencies，跳过安装脚本。外部服务、私有包、复杂构建步骤和动态加载的插件需单独配置。

保存 Python、JS 或 TS 源码时会重新检查入口及可识别的本地导入。仅有定义、需要浏览器环境、依赖缺失或语法错误时，请查看「运行说明」和 `RUN.md` 中的诊断。动态加载及外部包仍需实测。仅分析依赖、缺少必要 DLL、没有入口的类库、原生反汇编与伪代码等结果也会列出限制。APK、DEX 需在 Android 环境中构建和运行。

对可信的命令行程序，可以在解压目录执行以下命令。它会运行你指定的原程序及从源码构建的恢复版，两者分别使用原程序所在目录和 `.runtime/app/` 作为工作目录。

```powershell
python -I -B -X utf8 .studio/compare.py "D:\Original\App.exe" "参数一" 5
python -I -B -X utf8 .studio/compare.py --stdin input.txt --file result.txt "D:\Original\App.exe"
python -I -B -X utf8 .studio/compare.py --cases cases.json "D:\Original\App.exe"
```

批量模式只准备一次恢复版，按顺序运行 `cases.json` 中的用例。两个程序各自沿用自己的工作目录，前一组产生的数据可能影响下一组。建议用原程序的测试副本。每个程序每次默认限时 60 秒，可在原程序路径前加 `--timeout 120` 调整。以下示例中的参数和文件名请按实际程序修改。

```json
[
  {"name":"正常输入","args":["order","5"],"stdin":"2\n","files":["result.txt"]},
  {"name":"零数量","args":["order","0"],"stdinFile":"data/zero.txt"}
]
```

字段均可省略。`name` 不能重复。`stdin` 为 UTF-8 文本，`stdinFile` 为相对于用例清单目录的文件，两者只能选一个。`files` 只填写程序本次应写入的相对路径。命令会预先读取全部输入，逐字节核对标准输出、标准错误和指定文件，同时比较退出码。输出文件缺失或没有检测到本次写入时，会标为差异。

在「运行说明」中点「查看对比报告」，选择 `.runtime/comparison.json`。报告仅在浏览器本地解析，显示每组结果、退出码、首处差异的行号和字节偏移。行号从 1 开始，字节偏移从 0 开始。报告查看器支持 2 MiB 以内、最多 5000 组用例的文件。比较命令返回 0 表示本次一致，1 表示存在差异，2 表示未完成。测试只覆盖本次输入，界面交互与外部服务的行为需另外核对。

## 语言转换

打开一个源码文件后，点击顶部「语言转换」。输入框会载入当前代码，也可以点击「打开源码」、拖入文件或粘贴新代码。选择目标语言并点击「开始转换」，工作台会创建独立工程，自动并排显示原文和转换结果。

- **离线转换**支持 Python、JavaScript、TypeScript、Java、C#、C、C++ 之间的 42 个方向。适合常用函数、基本类型、分支、循环和部分数组操作。TypeScript 转 JavaScript 使用 esbuild。JavaScript 转 TypeScript 时，无法推断的参数可能标为 `any`。
- **同语言批量转换**适用于当前工程里有多个同语言文件的情况。使用未在转换框中改动的当前文件时，可以勾选全部同语言文件。转换结果沿用原目录，跳过的文件和原因可在「问题」及报告里查看。单文件上限为 256 KiB，一次最多 64 个文件，合计 8 MiB。
- **C# 跨文件转换**。打开联合工程中的 C# 源文件，保持输入内容不变，在离线转换界面选择「合并静态类为单文件」。适合同一命名空间内的简单静态类、静态方法和表达式形式的只读属性。输入合计最多 256 KiB。对照视图按原文件路径列出输入，报告列出参与转换和略过的程序集元数据文件。重载、实例状态或无法解析的引用需要人工适配。此操作不迁移构建配置和运行库。
- **本地模型**模式可另外选择 Go、Rust、Kotlin、Swift、PHP、Ruby 或 Lua。容许的输入长度取决于本机 Ollama 模型，工作台上限为单文件 32,000 字符。该模式下点「开始转换」会将代码发给本机 Ollama。
- **检查与导出**会对 Python、JS、TS 做语法检查，对 Java、C# 尝试编译，对 C、C++ 做语法树结构检查。可直接下载当前结果，或导出包含 `conversion-report.json` 的 ZIP。此前生成的工程可在「恢复记录」中找到。

跨语言转换会改变类型系统和运行库。复杂指针、继承、重载、异步流程和第三方库可能需要手动改写。批量模式按文件转换，运行前请核对模块路径、依赖、数值边界及行为。

可下载 [六种目标语言的示例源码](demo/Converted-Examples.zip)。这些文件来自上面的三模块 C# 示例。示例计算两件单价为 7 的商品的总价，每个版本的预期输出都是 `14`。

## 本地数据与限制

- 导入文件、结果与报告保存在 `projects/<记录 ID>/`，导出只包含输出目录和报告。恢复过程对输入做静态分析。各工具以当前用户权限运行，子进程提供超时与进程隔离。对来源不明的二进制建议在隔离虚拟机中操作。
- 单文件导入连同映射最多 256 MiB，基础恢复限时 180 秒，联合任务基础时限为 20 分钟。含原生程序的恢复任务有附加的分析时间预算。单文件和联合恢复的结果均限制为 20,000 个文件或 512 MiB。编辑器支持 2 MiB 以内的 UTF-8 文件。每组编译检查最多处理 256 个源码文件或 24 MiB。
- 每个原生模块按入口与导出优先顺序，最多尝试 **10,000 个函数**。单函数按控制流分析估计的机器码大小筛选，超过 **100 MB（100,000,000 字节）** 跳过，恰好等于上限的函数仍参与。超大函数单独计数。单模块反编译默认最多 1,800 秒，可于启动工作台前通过环境变量 `REVERSE_NATIVE_SECONDS` 调整（1 至 86,400 秒）。联合任务共享整个任务的剩余时间。查看 `analysis/decompilation.json` 和同目录的 JSONL 日志可核对尝试、超限、失败及已完成数量。通用 Mach-O 选择第一个架构。
- Python 按字节码模块计数。每个模块最多选入 **10,000 个函数**，按匹配版本 CPython 的 `co_code` 长度跳过超过 **100,000,000 字节**的函数。模块初始化与类体单独处理。触发上限时，符合条件的顶层函数可独立重编译验证，统计和跳过示例见 `analysis/*.limits.json`。缺少匹配解释器且无法从输入长度确定上限时，报告会列出所需版本。
- PyInstaller 提取入口及首个 PYZ 内的非标准库模块，单模块输入最多 256 MiB，最多 512 个模块。单个松散的 `.pyc` 同样支持到 256 MiB。
- AI 助手可选用本机 Ollama 服务。配置好本地模型并启动服务后，点击右侧任务选择模型。点「开始分析」时才会将当前文件、问题和联合工程的相关引用摘要提交至 `127.0.0.1:11434`。代码替换需手动应用。每次最多处理 32,000 个源码字符。

## 命令行

```powershell
python -X utf8 studio.py --status
python -X utf8 studio.py --no-browser --port 8731
python -X utf8 studio.py --recover demo\spectrum.min.js --export spectrum.zip
python -X utf8 studio.py --folder ".\MyApp" --entry App.exe --scope linked --export MyApp.zip
python -X utf8 studio.py --folder ".\MyApp" --entry App.exe --scope linked --output ".\Recovered" --prepare
python -X utf8 studio.py --folder ".\MyApp" --scope graph --with-scripts --no-resources --export graph.zip
python -X utf8 studio.py --convert example.py --to java --export example-java.zip
```

将 `example.py` 换成源文件路径。离线转换的目标参数可使用 `py`、`js`、`ts`、`java`、`cs`、`c`、`cpp`。用 `--model` 指定本机 Ollama 模型即可切换到模型转换。导出使用新文件名以保留已有 ZIP。恢复命令会自动查找脚本旁边的同名映射，例如 `spectrum.min.js.map`。

`--scope` 可取 `all`（默认）、`linked`（入口及依赖）或 `graph`（仅分析）。纯脚本目录自动纳入脚本，混合目录用 `--with-scripts` 纳入脚本，`--no-resources` 跳过附属资源导出。入口以导入目录为基准，允许子目录路径。

`--output` 将工程另存到一个新目录。`--prepare` 会提前安装声明的依赖并构建可信工程，适用于单文件恢复、联合恢复和语言转换。未指定 `--output` 时准备记录本身的输出目录。也可以直接启动，首次运行时会自动准备环境。

## 在其他机器安装

本机项目已配好工具。迁移源码后建议使用 Windows x64、Python 3.13、Node.js 24、JDK 17 或 21 和 .NET 6 或更高版本运行时。请让 `python` 指向安装依赖时使用的解释器。JDK 可以通过 JAVA_HOME 指定。C# 验证优先使用 Visual Studio Build Tools 中的 Roslyn。

```powershell
npm.cmd ci
npm.cmd run build
python -m pip install --target .tools/python -r engines/requirements-python.txt
python setup-dotnet.py
python setup-java.py
python setup-native.py
python -X utf8 studio.py --status
```

各引擎可按需安装。修改 `ui/` 后运行 `npm.cmd run build` 更新 `public/`，修改 Python 服务后重启。

运行 `python -X utf8 -m unittest discover -s tests -v` 可复查联合恢复、工程引用和静态类转换。测试在临时目录中创建样例。未安装 Roslyn 和 ILSpy 时，.NET 联合编译测试会跳过。
