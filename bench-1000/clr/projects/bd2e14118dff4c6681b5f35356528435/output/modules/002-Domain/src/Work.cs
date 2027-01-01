using System;
using System.Collections;
using System.Collections.Generic;
using System.Diagnostics;
using System.Runtime.CompilerServices;

public static class Work
{
	[CompilerGenerated]
	private sealed class _003CChunks_003Ed__0 : IEnumerable<string>, IEnumerable, IEnumerator<string>, IDisposable, IEnumerator
	{
		private int _003C_003E1__state;

		private string _003C_003E2__current;

		private int _003C_003El__initialThreadId;

		private string t;

		public string _003C_003E3__t;

		private int size;

		public int _003C_003E3__size;

		private int _003Ci_003E5__2;

		string IEnumerator<string>.Current
		{
			[DebuggerHidden]
			get
			{
				return _003C_003E2__current;
			}
		}

		object IEnumerator.Current
		{
			[DebuggerHidden]
			get
			{
				return _003C_003E2__current;
			}
		}

		[DebuggerHidden]
		public _003CChunks_003Ed__0(int _003C_003E1__state)
		{
			this._003C_003E1__state = _003C_003E1__state;
			_003C_003El__initialThreadId = Environment.CurrentManagedThreadId;
		}

		[DebuggerHidden]
		void IDisposable.Dispose()
		{
			_003C_003E1__state = -2;
		}

		private bool MoveNext()
		{
			switch (_003C_003E1__state)
			{
			default:
				return false;
			case 0:
				_003C_003E1__state = -1;
				_003Ci_003E5__2 = 0;
				break;
			case 1:
				_003C_003E1__state = -1;
				_003Ci_003E5__2 += size;
				break;
			}
			if (_003Ci_003E5__2 < t.Length)
			{
				_003C_003E2__current = t.Substring(_003Ci_003E5__2, Math.Min(t.Length - _003Ci_003E5__2, size));
				_003C_003E1__state = 1;
				return true;
			}
			return false;
		}

		bool IEnumerator.MoveNext()
		{
			//ILSpy generated this explicit interface implementation from .override directive in MoveNext
			return this.MoveNext();
		}

		[DebuggerHidden]
		void IEnumerator.Reset()
		{
			throw new NotSupportedException();
		}

		[DebuggerHidden]
		IEnumerator<string> IEnumerable<string>.GetEnumerator()
		{
			_003CChunks_003Ed__0 _003CChunks_003Ed__;
			if (_003C_003E1__state == -2 && _003C_003El__initialThreadId == Environment.CurrentManagedThreadId)
			{
				_003C_003E1__state = 0;
				_003CChunks_003Ed__ = this;
			}
			else
			{
				_003CChunks_003Ed__ = new _003CChunks_003Ed__0(0);
			}
			_003CChunks_003Ed__.t = _003C_003E3__t;
			_003CChunks_003Ed__.size = _003C_003E3__size;
			return _003CChunks_003Ed__;
		}

		[DebuggerHidden]
		IEnumerator IEnumerable.GetEnumerator()
		{
			return ((IEnumerable<string>)this).GetEnumerator();
		}
	}

	[IteratorStateMachine(typeof(_003CChunks_003Ed__0))]
	private static IEnumerable<string> Chunks(string t, int size)
	{
		//yield-return decompiler failed: Unexpected instruction in Iterator.Dispose()
		return new _003CChunks_003Ed__0(-2)
		{
			_003C_003E3__t = t,
			_003C_003E3__size = size
		};
	}

	public static object Evaluate(int n, string s)
	{
		return string.Join("/", Chunks(s, 3));
	}
}
