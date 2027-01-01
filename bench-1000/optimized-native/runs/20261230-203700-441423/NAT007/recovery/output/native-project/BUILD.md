# 从恢复源码构建 DLL

在 Windows x64 安装 Python 3.10+、Visual Studio C++ 工具与 Windows SDK，运行 build.cmd。生成文件位于 bin/recovered.dll。recovered.h 给出推断的函数声明与字段布局，exports.def 保留原导出序号。请用已知调用方的签名、输入、输出参数和状态核对行为。
