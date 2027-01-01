const n = Number(process.argv[2]),
  events = [];
try {
  if (n < 0) throw new RangeError("low");
  events.push(n);
} catch (s) {
  events.push(s.name);
} finally {
  events.push("closed");
}
const result = events;
console.log(JSON.stringify(result));
