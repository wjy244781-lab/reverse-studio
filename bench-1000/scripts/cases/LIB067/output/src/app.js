let p = process || {},
  argv = p.argv || [],
  env = p.env || {},
  isColorSupported =
    !(env.NO_COLOR || argv.includes("--no-color")) &&
    (!!env.FORCE_COLOR ||
      argv.includes("--color") ||
      p.platform === "win32" ||
      ((p.stdout || {}).isTTY && env.TERM !== "dumb") ||
      !!env.CI),
  formatter =
    (m, b, t = m) =>
    (e) => {
      let r = "" + e,
        x = r.indexOf(b, m.length);
      return ~x ? m + replaceClose(r, b, t, x) + b : m + r + b;
    },
  replaceClose = (m, b, t, e) => {
    let r = "",
      x = 0;
    do ((r += m.substring(x, e) + t), (x = e + b.length), (e = m.indexOf(b, x)));
    while (~e);
    return r + m.substring(x);
  },
  createColors = (m = isColorSupported) => {
    let b = m ? formatter : () => String;
    return {
      isColorSupported: m,
      reset: b("[0m", "[0m"),
      bold: b("[1m", "[22m", "[22m[1m"),
      dim: b("[2m", "[22m", "[22m[2m"),
      italic: b("[3m", "[23m"),
      underline: b("[4m", "[24m"),
      inverse: b("[7m", "[27m"),
      hidden: b("[8m", "[28m"),
      strikethrough: b("[9m", "[29m"),
      black: b("[30m", "[39m"),
      red: b("[31m", "[39m"),
      green: b("[32m", "[39m"),
      yellow: b("[33m", "[39m"),
      blue: b("[34m", "[39m"),
      magenta: b("[35m", "[39m"),
      cyan: b("[36m", "[39m"),
      white: b("[37m", "[39m"),
      gray: b("[90m", "[39m"),
      bgBlack: b("[40m", "[49m"),
      bgRed: b("[41m", "[49m"),
      bgGreen: b("[42m", "[49m"),
      bgYellow: b("[43m", "[49m"),
      bgBlue: b("[44m", "[49m"),
      bgMagenta: b("[45m", "[49m"),
      bgCyan: b("[46m", "[49m"),
      bgWhite: b("[47m", "[49m"),
      blackBright: b("[90m", "[39m"),
      redBright: b("[91m", "[39m"),
      greenBright: b("[92m", "[39m"),
      yellowBright: b("[93m", "[39m"),
      blueBright: b("[94m", "[39m"),
      magentaBright: b("[95m", "[39m"),
      cyanBright: b("[96m", "[39m"),
      whiteBright: b("[97m", "[39m"),
      bgBlackBright: b("[100m", "[49m"),
      bgRedBright: b("[101m", "[49m"),
      bgGreenBright: b("[102m", "[49m"),
      bgYellowBright: b("[103m", "[49m"),
      bgBlueBright: b("[104m", "[49m"),
      bgMagentaBright: b("[105m", "[49m"),
      bgCyanBright: b("[106m", "[49m"),
      bgWhiteBright: b("[107m", "[49m"),
    };
  };
((module.exports = createColors()), (module.exports.createColors = createColors));
