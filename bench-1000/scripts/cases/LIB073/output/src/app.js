export var base = {
    8: "Backspace",
    9: "Tab",
    10: "Enter",
    12: "NumLock",
    13: "Enter",
    16: "Shift",
    17: "Control",
    18: "Alt",
    20: "CapsLock",
    27: "Escape",
    32: " ",
    33: "PageUp",
    34: "PageDown",
    35: "End",
    36: "Home",
    37: "ArrowLeft",
    38: "ArrowUp",
    39: "ArrowRight",
    40: "ArrowDown",
    44: "PrintScreen",
    45: "Insert",
    46: "Delete",
    59: ";",
    61: "=",
    91: "Meta",
    92: "Meta",
    106: "*",
    107: "+",
    108: ",",
    109: "-",
    110: ".",
    111: "/",
    144: "NumLock",
    145: "ScrollLock",
    160: "Shift",
    161: "Shift",
    162: "Control",
    163: "Control",
    164: "Alt",
    165: "Alt",
    173: "-",
    186: ";",
    187: "=",
    188: ",",
    189: "-",
    190: ".",
    191: "/",
    192: "`",
    219: "[",
    220: "\\",
    221: "]",
    222: "'",
  },
  shift = {
    48: ")",
    49: "!",
    50: "@",
    51: "#",
    52: "$",
    53: "%",
    54: "^",
    55: "&",
    56: "*",
    57: "(",
    59: ":",
    61: "+",
    173: "_",
    186: ":",
    187: "+",
    188: "<",
    189: "_",
    190: ">",
    191: "?",
    192: "~",
    219: "{",
    220: "|",
    221: "}",
    222: '"',
  };
for (
  var i = typeof navigator < "u" && /Mac/.test(navigator.platform),
    f =
      typeof navigator < "u" &&
      /MSIE \d|Trident\/(?:[7-9]|\d{2,})\..*rv:(\d+)/.exec(navigator.userAgent),
    r = 0;
  r < 10;
  r++
)
  base[48 + r] = base[96 + r] = String(r);
for (var r = 1; r <= 24; r++) base[r + 111] = "F" + r;
for (var r = 65; r <= 90; r++)
  ((base[r] = String.fromCharCode(r + 32)), (shift[r] = String.fromCharCode(r)));
for (var t in base) shift.hasOwnProperty(t) || (shift[t] = base[t]);
export function keyName(o) {
  var a =
      (i && o.metaKey && o.shiftKey && !o.ctrlKey && !o.altKey) ||
      (f && o.shiftKey && o.key && o.key.length == 1) ||
      o.key == "Unidentified",
    e = (!a && o.key) || (o.shiftKey ? shift : base)[o.keyCode] || o.key || "Unidentified";
  return (
    e == "Esc" && (e = "Escape"),
    e == "Del" && (e = "Delete"),
    e == "Left" && (e = "ArrowLeft"),
    e == "Up" && (e = "ArrowUp"),
    e == "Right" && (e = "ArrowRight"),
    e == "Down" && (e = "ArrowDown"),
    e
  );
}
