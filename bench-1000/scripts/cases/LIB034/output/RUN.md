# 从源码启动

入口为 `src/source.js`。需要 Python 3.10+ 和 Node.js 24+（含 npm）。

确认源码和依赖可信后，完整解压本目录。Windows 双击 `run.cmd`，或在终端运行 `.\run.cmd`。使用 Linux、macOS 或 Git Bash 时，运行 `sh run.sh`。参数可直接跟在脚本名后。

启动器读取 `.studio/plan.json`，在 `.runtime/app` 中准备资源和编译结果。修改源码后重新启动即可。运行产生的相对路径文件也在此目录中。仅准备环境与构建时可运行 `python -I -B -S -X utf8 .studio/launch.py prepare`。

以下导入与 package.json 中的包名未直接匹配，请核对运行依赖。@codemirror/language、@codemirror/lang-sql、@codemirror/lang-cpp、@codemirror/lang-css、@codemirror/lang-go、@codemirror/lang-html、@codemirror/lang-java、@codemirror/lang-javascript、@codemirror/lang-jinja、@codemirror/lang-json、@codemirror/lang-less、@codemirror/lang-liquid
按映射中的源码入口启动。浏览器 API 和前端框架需在相应宿主中运行。

## 对照原程序

对可信的命令行程序，可运行 `python -I -B -X utf8 .studio/compare.py "原程序路径" 参数`。这会实际运行原程序和恢复版，分别使用原程序所在目录和 `.runtime/app` 作为工作目录。可在原程序路径前添加 `--stdin input.txt` 指定输入，添加 `--file result.txt` 比较指定输出文件。

多组输入可以保存为 UTF-8 的 `cases.json`，按实际程序调整参数。

```json
[
  {"name":"正常输入","args":["order","5"]},
  {"name":"零数量","args":["order","0"]}
]
```

运行 `python -I -B -X utf8 .studio/compare.py --cases cases.json "原程序路径"`。每组可选填 `stdin` 文本或 `stdinFile` 输入文件，以及 `files` 输出文件列表。输入路径以清单所在目录为准，输出路径以各自的工作目录为准。默认每次限时 60 秒。各组按顺序运行并保留前一组数据，建议使用原程序的测试副本。

在工作台「运行说明」中点「查看对比报告」，选择 `.runtime/comparison.json`。报告比较退出码及标准输出、标准错误和指定文件的字节内容。差异会标出首个不一致的位置，缺失或未检测到写入的文件会单独标明。对比命令退出码 0 表示一致，1 表示有差异，2 表示未完成。结果仅覆盖本次输入，界面交互需要单独验证。
