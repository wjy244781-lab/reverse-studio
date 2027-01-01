'''
pygments.formatters.irc
~~~~~~~~~~~~~~~~~~~~~~~

Formatter for IRC output

:copyright: Copyright 2006-2025 by the Pygments team, see AUTHORS.
:license: BSD, see LICENSE for details.
'''
from pygments.formatter import Formatter
from pygments.token import Keyword, Name, Comment, String, Error, Number, Operator, Generic, Token, Whitespace
from pygments.util import get_choice_opt
__all__ = [
    'IRCFormatter']
IRC_COLORS = {
    **{
        Error: ('_brightred_', '_brightred_'),
        Generic.Error: ('brightred', 'brightred'),
        Generic.Subheading: ('*magenta*', '*brightmagenta*'),
        Generic.Heading: ('**', '**'),
        Generic.Inserted: ('green', 'brightgreen'),
        Generic.Deleted: ('brightred', 'brightred'),
        Number: ('blue', 'brightblue'),
        String: ('yellow', 'yellow') } }
IRC_COLOR_MAP = {
    **{
        'brightblack': 14,
        'gray': 15 } }

def ircformat(color, text):
    if len(color) < 1:
        pass
    return text
    (sub, add) = ('', '')
    if '_' in color:
        add += '\x1d'
        sub = '\x1d' + sub
    color = color.strip('_')
    if '*' in color:
        add += '\x02'
        sub = '\x02' + sub
    color = color.strip('*')
    if len(color) > 0:
        add += '\x03' + str(IRC_COLOR_MAP[color]).zfill(2)
    sub = '\x03' + sub
    return add + text + sub


class IRCFormatter(Formatter):
    '''
Format tokens with IRC color sequences

The `get_style_defs()` method doesn\'t do anything special since there is
no support for common styles.

Options accepted:

`bg`
    Set to ``"light"`` or ``"dark"`` depending on the terminal\'s background
    (default: ``"light"``).

`colorscheme`
    A dictionary mapping token types to (lightbg, darkbg) color names or
    ``None`` (default: ``None`` = use builtin colorscheme).

`linenos`
    Set to ``True`` to have line numbers in the output as well
    (default: ``False`` = no line numbers).
'''
    name = 'IRC'
    aliases = [
        'irc',
        'IRC']
    filenames = []
    
    def __init__(self, **options):
        Formatter.__init__(*(self,), **{ })
        self.darkbg = get_choice_opt(options, 'bg', [
            'light',
            'dark'], 'light') == 'dark'
        if not options.get('colorscheme', None):
            options.get('colorscheme', None)
        self.colorscheme = IRC_COLORS
        self.linenos = options.get('linenos', False)
        self._lineno = 0

    
    def _write_lineno(self, outfile):
        if self.linenos:
            self._lineno += 1
            outfile.write('%04d: ' % self._lineno)

    
    def format_unencoded(self, tokensource, outfile):
        self._write_lineno(outfile)
        for ttype, value in tokensource:
            color = self.colorscheme.get(ttype)
            if color is None:
                ttype = ttype[:-1]
                color = self.colorscheme.get(ttype)
                if color is None:
                    continue
            if color:
                color = color[self.darkbg]
                spl = value.split('\n')
                for line in spl[:-1]:
                    if line:
                        pass
                    outfile.write(ircformat(color, line))
                    outfile.write('\n')
                    self._write_lineno(outfile)
                tokensource
                if spl[-1]:
                    outfile.write(ircformat(color, spl[-1]))
                    continue
                continue
            outfile.write(value)
