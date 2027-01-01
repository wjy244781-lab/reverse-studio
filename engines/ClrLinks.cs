using System;
using System.Collections.Generic;
using System.IO;
using System.Text;
using System.Web.Script.Serialization;
using Mono.Cecil;
using Mono.Cecil.Cil;
using Mono.Cecil.Pdb;

// Read metadata and IL directly. Never load the input into the CLR.
internal static class ClrLinks
{
    const int MaxReferences = 1024;
    const int MaxSymbols = 12000;
    const int MaxCalls = 12000;
    static int symbolCount;
    static int callCount;
    static readonly List<string> notes = new List<string>();
    static readonly Dictionary<string, Dependency> refs = new Dictionary<string, Dependency>();
    static readonly Dictionary<MethodDefinition, Dependency> imports = new Dictionary<MethodDefinition, Dependency>();

    public sealed class Dependency
    {
        public string name;
        public string kind;
        public string version;
        public readonly List<string> symbols = new List<string>();
        public readonly List<object> calls = new List<object>();
        readonly HashSet<string> seenSymbols = new HashSet<string>();
        readonly HashSet<string> seenCalls = new HashSet<string>();

        public void Observe(string callee, MethodDefinition from)
        {
            callee = Clip(callee);
            if (symbolCount < MaxSymbols && seenSymbols.Add(callee))
            {
                symbols.Add(callee);
                symbolCount++;
            }
            if (from == null || callCount >= MaxCalls)
                return;
            string caller = Clip(from.DeclaringType.FullName + "." + from.Name);
            if (seenCalls.Add(caller + "\0" + callee))
            {
                calls.Add(new { caller, callee });
                callCount++;
            }
        }
    }

    static string Clip(string text)
    {
        return text.Length > 300 ? text.Substring(0, 300) : text;
    }

    static Dependency Reference(string kind, string name, string version)
    {
        if (string.IsNullOrEmpty(name))
            return null;
        string key = kind + ":" + name + ":" + version;
        Dependency item;
        if (!refs.TryGetValue(key, out item))
        {
            if (refs.Count >= MaxReferences)
                return null;
            item = new Dependency { name = Clip(name), kind = kind, version = version };
            refs.Add(key, item);
        }
        return item;
    }

    static void Observe(MethodReference callee, MethodDefinition caller)
    {
        var method = callee.GetElementMethod();
        var native = method as MethodDefinition;
        Dependency target;
        if (native != null)
        {
            if (imports.TryGetValue(native, out target))
                target.Observe(native.PInvokeInfo.EntryPoint, caller);
            return;
        }
        var type = method.DeclaringType;
        if (type == null)
            return;
        var origin = type.Scope as AssemblyNameReference;
        if (origin == null)
            return;
        target = Reference("managed", origin.Name, origin.Version.ToString());
        if (target != null)
            target.Observe(type.GetElementType().FullName + "." + method.Name, caller);
    }

    static void Scan(ModuleDefinition module)
    {
        foreach (var reference in module.AssemblyReferences)
            Reference("managed", reference.Name, reference.Version.ToString());
        var methods = new List<MethodDefinition>();
        foreach (var type in module.GetTypes())
        {
            foreach (var method in type.Methods)
            {
                if (methods.Count >= 100000)
                {
                    notes.Add("方法数量超过限制，已省略部分调用信息。");
                    return;
                }
                methods.Add(method);
                if (!method.IsPInvokeImpl || !method.HasPInvokeInfo)
                    continue;
                var info = method.PInvokeInfo;
                var library = Reference("pinvoke", info.Module.Name, "");
                if (library == null)
                    continue;
                imports[method] = library;
                library.Observe(info.EntryPoint, null);
            }
        }
        foreach (var member in module.GetMemberReferences())
        {
            var method = member as MethodReference;
            if (method != null)
                Observe(method, null);
            if (symbolCount >= MaxSymbols)
                break;
        }

        int broken = 0;
        int instructions = 0;
        foreach (var caller in methods)
        {
            if (instructions >= 2000000 || callCount >= MaxCalls)
            {
                notes.Add("调用关系数量达到分析上限，已保留部分结果。");
                break;
            }
            if (!caller.HasBody)
                continue;
            try
            {
                foreach (var instruction in caller.Body.Instructions)
                {
                    instructions++;
                    var code = instruction.OpCode.Code;
                    if (code != Code.Call && code != Code.Callvirt && code != Code.Newobj && code != Code.Jmp)
                        continue;
                    var method = instruction.Operand as MethodReference;
                    if (method != null)
                        Observe(method, caller);
                }
                caller.Body = null;
            }
            catch (Exception)
            {
                broken++;
            }
        }
        if (broken != 0)
            notes.Add(broken + " 个方法的 IL 读取失败。");
        if (refs.Count >= MaxReferences || symbolCount >= MaxSymbols)
            notes.Add("依赖或导入符号达到分析上限。");
    }

    static string Architecture(ModuleDefinition module)
    {
        if (module.Architecture != TargetArchitecture.I386)
            return module.Architecture == TargetArchitecture.AMD64 ? "x64" : module.Architecture.ToString();
        return (module.Attributes & ModuleAttributes.ILOnly) != 0 &&
            ((module.Attributes & ModuleAttributes.Required32Bit) == 0 ||
             (module.Attributes & ModuleAttributes.Preferred32Bit) != 0) ? "AnyCPU" : "x86";
    }

    static bool Matches(ModuleDefinition module, string path)
    {
        if (!module.HasDebugHeader)
            return false;
        using (var file = File.OpenRead(path))
        using (var reader = new PdbReaderProvider().GetSymbolReader(module, file))
        {
            return reader.ProcessDebugHeader(module.GetDebugHeader());
        }
    }

    public static int Main(string[] args)
    {
        Console.OutputEncoding = new UTF8Encoding(false);
        try
        {
            using (var module = ModuleDefinition.ReadModule(args[0], new ReaderParameters
                { ReadingMode = ReadingMode.Deferred, ReadSymbols = false }))
            {
                if (args.Length > 1)
                {
                    Console.WriteLine(Matches(module, args[1]) ? "true" : "false");
                    return 0;
                }
                var identity = module.Assembly.Name;
                Scan(module);
                var main = module.EntryPoint;
                var result = new {
                    name = Clip(identity.Name),
                    version = identity.Version.ToString(),
                    architecture = Architecture(module),
                    entry = main == null ? "" : Clip(main.DeclaringType.FullName + "." + main.Name),
                    references = refs.Values, warnings = notes
                };
                Console.Write(new JavaScriptSerializer { MaxJsonLength = 24 * 1024 * 1024 }.Serialize(result));
            }
            return 0;
        }
        catch (Exception e)
        {
            Console.Error.WriteLine(e.GetType().Name + ": " + Clip(e.Message));
            return 1;
        }
    }
}
