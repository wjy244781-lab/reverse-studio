using System;
using System.Collections;
using System.Collections.Generic;
using System.Diagnostics;
using System.Runtime.CompilerServices;
using System.Text;

public static class Work
{
	[CompilerGenerated]
	private sealed class _003CSequence_003Ed__0 : IEnumerable<int>, IEnumerable, IEnumerator<int>, IDisposable, IEnumerator
	{
		private int _003C_003E1__state;

		private int _003C_003E2__current;

		private int _003C_003El__initialThreadId;

		private StringBuilder b;

		public StringBuilder _003C_003E3__b;

		private int _003Ci_003E5__2;

		int IEnumerator<int>.Current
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
		public _003CSequence_003Ed__0(int _003C_003E1__state)
		{
			this._003C_003E1__state = _003C_003E1__state;
			_003C_003El__initialThreadId = Environment.CurrentManagedThreadId;
		}

		[DebuggerHidden]
		void IDisposable.Dispose()
		{
			int num = _003C_003E1__state;
			if (num == -3 || num == 1)
			{
				try
				{
				}
				finally
				{
					_003C_003Em__Finally1();
				}
			}
			_003C_003E1__state = -2;
		}

		private bool MoveNext()
		{
			try
			{
				switch (_003C_003E1__state)
				{
				default:
					return false;
				case 0:
					_003C_003E1__state = -1;
					_003C_003E1__state = -3;
					_003Ci_003E5__2 = 0;
					break;
				case 1:
					_003C_003E1__state = -3;
					_003Ci_003E5__2++;
					break;
				}
				if (_003Ci_003E5__2 < 10)
				{
					_003C_003E2__current = _003Ci_003E5__2;
					_003C_003E1__state = 1;
					return true;
				}
				_003C_003Em__Finally1();
				return false;
			}
			catch
			{
				//try-fault
				((IDisposable)this).Dispose();
				throw;
			}
		}

		bool IEnumerator.MoveNext()
		{
			//ILSpy generated this explicit interface implementation from .override directive in MoveNext
			return this.MoveNext();
		}

		private void _003C_003Em__Finally1()
		{
			_003C_003E1__state = -1;
			b.Append("done");
		}

		[DebuggerHidden]
		void IEnumerator.Reset()
		{
			throw new NotSupportedException();
		}

		[DebuggerHidden]
		IEnumerator<int> IEnumerable<int>.GetEnumerator()
		{
			_003CSequence_003Ed__0 _003CSequence_003Ed__;
			if (_003C_003E1__state == -2 && _003C_003El__initialThreadId == Environment.CurrentManagedThreadId)
			{
				_003C_003E1__state = 0;
				_003CSequence_003Ed__ = this;
			}
			else
			{
				_003CSequence_003Ed__ = new _003CSequence_003Ed__0(0);
			}
			_003CSequence_003Ed__.b = _003C_003E3__b;
			return _003CSequence_003Ed__;
		}

		[DebuggerHidden]
		IEnumerator IEnumerable.GetEnumerator()
		{
			return ((IEnumerable<int>)this).GetEnumerator();
		}
	}

	[IteratorStateMachine(typeof(_003CSequence_003Ed__0))]
	private static IEnumerable<int> Sequence(StringBuilder b)
	{
		//yield-return decompiler failed: Unexpected instruction in Iterator.Dispose()
		return new _003CSequence_003Ed__0(-2)
		{
			_003C_003E3__b = b
		};
	}

	public static object Evaluate(int n, string s)
	{
		StringBuilder stringBuilder = new StringBuilder();
		foreach (int item in Sequence(stringBuilder))
		{
			stringBuilder.Append(item);
			if (item >= Math.Abs(n))
			{
				break;
			}
		}
		return stringBuilder.ToString();
	}
}
