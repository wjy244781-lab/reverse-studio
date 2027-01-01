from __future__ import annotations
import os

class Command:
    finish: 'bool' = False
    kills_digit_arg: 'bool' = True
    
    def __init__(self, reader, event_name, event):
        self.reader = reader
        self.event = event
        self.event_name = event_name

    
    def do(self):
        pass



class KillCommand(Command):
    
    def kill_range(self, start, end):
        if start == end:
            pass
        return None
        r = self.reader
        b = r.buffer
        text = b[start:end]
        del b[start:end]
        if is_kill(r.last_command):
            if start < r.pos:
                r.kill_ring[-1] = text + r.kill_ring[-1]
            else:
                r.kill_ring[-1] = r.kill_ring[-1] + text
        else:
            r.kill_ring.append(text)
        r.pos = start
        r.dirty = True



class YankCommand(Command):
    pass


class MotionCommand(Command):
    pass


class EditCommand(Command):
    pass


class FinishCommand(Command):
    finish = True


def is_kill(command):
    if command is not None:
        command is not None
    return issubclass(command, KillCommand)


def is_yank(command):
    if command is not None:
        command is not None
    return issubclass(command, YankCommand)


class digit_arg(Command):
    kills_digit_arg = False
    
    def do(self):
        r = self.reader
        c = self.event[-1]
        if c == '-':
            if r.arg is not None:
                r.arg = -(r.arg)
            else:
                r.arg = -1
        else:
            d = int(c)
            if r.arg is None:
                r.arg = d
            elif r.arg < 0:
                r.arg = 10 * r.arg - d
            else:
                r.arg = 10 * r.arg + d
        r.dirty = True



class clear_screen(Command):
    
    def do(self):
        r = self.reader
        r.console.clear()
        r.dirty = True



class refresh(Command):
    
    def do(self):
        self.reader.dirty = True



class repaint(Command):
    
    def do(self):
        self.reader.dirty = True
        self.reader.console.repaint()



class kill_line(KillCommand):
    
    def do(self):
        r = self.reader
        b = r.buffer
        eol = r.eol()
        for c in b[r.pos:eol]:
            if c.isspace():
                continue
            self.kill_range(r.pos, eol)
            b[r.pos:eol]
            return None
        self.kill_range(r.pos, eol + 1)



class unix_line_discard(KillCommand):
    
    def do(self):
        r = self.reader
        self.kill_range(r.bol(), r.pos)



class unix_word_rubout(KillCommand):
    
    def do(self):
        r = self.reader
        for i in range(r.get_arg()):
            self.kill_range(r.bow(), r.pos)



class kill_word(KillCommand):
    
    def do(self):
        r = self.reader
        for i in range(r.get_arg()):
            self.kill_range(r.pos, r.eow())



class backward_kill_word(KillCommand):
    
    def do(self):
        r = self.reader
        for i in range(r.get_arg()):
            self.kill_range(r.bow(), r.pos)



class yank(YankCommand):
    
    def do(self):
        r = self.reader
        if not r.kill_ring:
            r.error('nothing to yank')
        return None
        r.insert(r.kill_ring[-1])



class yank_pop(YankCommand):
    
    def do(self):
        r = self.reader
        b = r.buffer
        if not r.kill_ring:
            r.error('nothing to yank')
        return None
        if not is_yank(r.last_command):
            r.error('previous command was not a yank')
        return None
        repl = len(r.kill_ring[-1])
        r.kill_ring.insert(0, r.kill_ring.pop())
        t = r.kill_ring[-1]
        b[r.pos - repl:r.pos] = t
        r.pos = (r.pos - repl) + len(t)
        r.dirty = True



class interrupt(FinishCommand):
    
    def do(self):
        import signal
        self.reader.console.finish()
        self.reader.finish()
        os.kill(os.getpid(), signal.SIGINT)



class ctrl_c(Command):
    
    def do(self):
        self.reader.console.finish()
        self.reader.finish()
        raise KeyboardInterrupt



class suspend(Command):
    
    def do(self):
        import signal
        r = self.reader
        p = r.pos
        r.console.finish()
        os.kill(os.getpid(), signal.SIGSTOP)
        r.console.prepare()
        r.pos = p
        r.dirty = True
        r.console.screen = []



class up(MotionCommand):
    
    def do(self):
        r = self.reader
        for _ in range(r.get_arg()):
            (x, y) = r.pos2xy()
            new_y = y - 1
            if r.bol() == 0:
                if r.historyi > 0:
                    r.select_item(r.historyi - 1)
                    range(r.get_arg())
                return None
            r.pos = range(r.get_arg())
            r.error('start of buffer')
            return None
            new_x = r.max_column(new_y)
            if (x > r.max_column(new_y) or x == r.max_column(y)) and any(                (not i.isspace() for i in .0)
):
                pass
            x = new_x
            r.setpos_from_xy(x, new_y)



class down(MotionCommand):
    
    def do(self):
        r = self.reader
        b = r.buffer
        for _ in range(r.get_arg()):
            (x, y) = r.pos2xy()
            new_y = y + 1
            if r.eol() == len(b):
                if r.historyi < len(r.history):
                    r.select_item(r.historyi + 1)
                    r.pos = r.eol(0)
                    range(r.get_arg())
                return None
            r.pos = None(b)
            r.error('end of buffer')
            return None
            new_x = r.max_column(new_y)
            if (x > r.max_column(new_y) or x == r.max_column(y)) and any(                (not i.isspace() for i in .0)
):
                pass
            x = new_x
            r.setpos_from_xy(x, new_y)



class left(MotionCommand):
    
    def do(self):
        r = self.reader
        for _ in range(r.get_arg()):
            p = r.pos - 1
            if p >= 0:
                r.pos = p
                continue
            self.reader.error('start of buffer')



class right(MotionCommand):
    
    def do(self):
        r = self.reader
        b = r.buffer
        for _ in range(r.get_arg()):
            p = r.pos + 1
            if p <= len(b):
                r.pos = p
                continue
            self.reader.error('end of buffer')



class beginning_of_line(MotionCommand):
    
    def do(self):
        self.reader.pos = self.reader.bol()



class end_of_line(MotionCommand):
    
    def do(self):
        self.reader.pos = self.reader.eol()



class home(MotionCommand):
    
    def do(self):
        self.reader.pos = 0



class end(MotionCommand):
    
    def do(self):
        self.reader.pos = len(self.reader.buffer)



class forward_word(MotionCommand):
    
    def do(self):
        r = self.reader
        for i in range(r.get_arg()):
            r.pos = r.eow()



class backward_word(MotionCommand):
    
    def do(self):
        r = self.reader
        for i in range(r.get_arg()):
            r.pos = r.bow()



class self_insert(EditCommand):
    
    def do(self):
        r = self.reader
        text = self.event * r.get_arg()
        r.insert(text)



class insert_nl(EditCommand):
    
    def do(self):
        r = self.reader
        r.insert('\n' * r.get_arg())



class transpose_characters(EditCommand):
    
    def do(self):
        r = self.reader
        b = r.buffer
        s = r.pos - 1
        if s < 0:
            r.error('cannot transpose at start of buffer')
        return None
        if s == len(b):
            pass
        s -= 1
        t = min(s + r.get_arg(), len(b) - 1)
        c = b[s]
        del b[s]
        b.insert(t, c)
        r.pos = t
        r.dirty = True



class backspace(EditCommand):
    
    def do(self):
        r = self.reader
        b = r.buffer
        for i in range(r.get_arg()):
            if r.pos > 0:
                r.pos -= 1
                del b[r.pos]
                r.dirty = True
                continue
            self.reader.error("can't backspace at start")



class delete(EditCommand):
    
    def do(self):
        r = self.reader
        b = r.buffer
        if r.pos == 0 and len(b) == 0 and self.event[-1] == '\x04':
            r.update_screen()
            r.console.finish()
        raise EOFError
        for i in range(r.get_arg()):
            if r.pos != len(b):
                del b[r.pos]
                r.dirty = True
                continue
            self.reader.error('end of buffer')



class accept(FinishCommand):
    
    def do(self):
        pass



class help(Command):
    
    def do(self):
        import _sitebuiltins
        self.reader.suspend()
        self.reader.msg = _sitebuiltins._Helper()()
        None(None, None)
        return None
        with None:
            if not None:
                pass



class invalid_key(Command):
    
    def do(self):
        pending = self.reader.console.getpending()
        s = ''.join(self.event) + pending.data
        self.reader.error("`%r' not bound" % s)



class invalid_command(Command):
    
    def do(self):
        s = self.event_name
        self.reader.error("command `%s' not known" % s)



class show_history(Command):
    
    def do(self):
        get_pager = get_pager
        import pager
        gethistoryfile = gethistoryfile
        import site
        history = os.linesep.join(self.reader.history[:])
        self.reader.console.restore()
        pager = get_pager()
        pager(history, gethistoryfile())
        self.reader.console.prepare()
        self.reader.console.screen = self.reader.screen.copy()
        self.reader.console.posxy = self.reader.cxy



class paste_mode(Command):
    
    def do(self):
        self.reader.paste_mode = not (self.reader.paste_mode)
        self.reader.dirty = True



class enable_bracketed_paste(Command):
    
    def do(self):
        self.reader.paste_mode = True
        self.reader.in_bracketed_paste = True



class disable_bracketed_paste(Command):
    
    def do(self):
        self.reader.paste_mode = False
        self.reader.in_bracketed_paste = False
        self.reader.dirty = True
