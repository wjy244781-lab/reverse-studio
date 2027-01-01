using System.IO;
using System.Text;

public static class Work
{
	public static object Evaluate(int n, string s)
	{
		using MemoryStream memoryStream = new MemoryStream();
		using (BinaryWriter binaryWriter = new BinaryWriter(memoryStream, Encoding.UTF8, leaveOpen: true))
		{
			binaryWriter.Write(n);
			binaryWriter.Write(s);
		}
		memoryStream.Position = 0L;
		using BinaryReader binaryReader = new BinaryReader(memoryStream);
		return binaryReader.ReadInt32() + ":" + binaryReader.ReadString() + ":" + memoryStream.Length;
	}
}
