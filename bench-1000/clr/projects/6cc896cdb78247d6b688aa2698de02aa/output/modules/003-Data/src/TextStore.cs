public class TextStore : ITextWriter
{
	private string t;

	public void Put(string s)
	{
		t = s;
	}

	public string Read()
	{
		return t;
	}
}
