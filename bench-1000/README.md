# 1000 例源码恢复实测

双击 [离线交互报告](report/index.html) 可筛选全部案例和查看运行结果。每条记录都提供本机相对路径，移动报告时请一并移动父目录。完整判定口径见 [恢复报告](report/恢复报告.md)。

- [逐例明细](report/cases.csv) 记录模块来源、阶段结论、摘要与诊断。路径以本目录为基准。
- [逐组输出](report/vectors.csv) 按实际输入记录双边结果。含前导公式字符的 CSV 单元格会加单引号，原始文本请查 [JSON](report/observations.json)。
- [输入指纹清单](report/inputs.json) 列出每个测试对象的具体文件与 SHA-256。多个 DLL 与入口共同算一个测试对象。
- [运行日志](run.log) 为完整入口的缓存复跑记录。四个分组各自保存首轮产物、源码和工作台生成的 report.json。

## 复测

Python 字节码与原生 DLL 的优化复测另有 [对比报告与函数边界测试](优化复测.md)。

以下命令在主项目根目录的 PowerShell 中执行。测试使用当前安装的 Reverse Studio 源码和本地工具链。需要与本轮相同的 CPython 3.13、Node.js 24、.NET 运行时、Roslyn、JDK、MSVC 及项目已配置的引擎。仅在信任测试脚本与本地产物的情况下执行。

- `python -B -X utf8 bench-1000/run.py --report-only` 仅复核文件、指纹、统计与证据并生成汇总。
- `python -B -X utf8 bench-1000/run.py` 优先使用已有分组结果，继续缺失步骤。若在复测中断，可运行复测子目录内的同名脚本继续。
- `python -B -X utf8 bench-1000/run.py --fresh` 在 `bench-1000/reruns/时间戳/` 创建新的测试副本，沿用冻结的 610 个库模块输入，其余 390 个程序按相同定义重建。该命令适合升级引擎后对比，不会覆盖本轮结果。
- `node bench-1000/check-report.cjs` 用本机 Chrome 对首轮报告的筛选、分页、详情、链接与窄屏布局做回归检查。此检查包含本轮固定计数，若引擎更新请按新结果调整基线。

## 数据范围

| 路径 | 内容 |
| --- | --- |
| `scripts/cases/PYL*` | 400 个独立 CPython 库模块的 PYC。仅做静态检查。 |
| `scripts/cases/LIB*` | 210 个本机 npm 模块经 esbuild 压缩的样本。其中 60 个提供外部映射。 |
| `scripts/cases/PYA*` | 100 个自建 Python 命令行程序，涉及数据处理、算法、异步、对象、嵌套控制流等。 |
| `scripts/cases/JSA*` | 45 个自建 JS 与 15 个带映射的 TS 命令行程序。 |
| `clr/` | 70 个独立 .NET EXE，30 个 EXE 和 DLL 联合工程，恢复记录在本组 projects 内。 |
| `java/` | 24 个 CLASS 和 36 个 JAR。包含记录类、接口默认方法、Lambda 和流处理。 |
| `low/` | 60 个 WebAssembly 模块与 10 个原生 DLL。原生组止于静态分析。 |

筛选与制样逻辑在 `scripts/corpus.py` 和 `scripts/transform.cjs`。原始库样例来自本机 Python 标准库、site-packages 和项目的 node_modules，安装文件按原地只读方式使用。库样本未作应用程序运行。压缩后的不同发行文件可能来自同一上游代码库，指纹不同只表示输入文件集合不同。各库版权和许可归其各自权利人所有。测试中自建参考程序与恢复程序的运行数据记录在各组的 observed.json 或 comparison.json。

所有测试记录、代码和临时文件保存在独立测试目录。报告中的恢复耗时来自工作台的 duration 字段。个别记录复核了原检查器无法读取的警告，产品之外额外使用独立脚本验证。复核时没有修改工作台逻辑。
