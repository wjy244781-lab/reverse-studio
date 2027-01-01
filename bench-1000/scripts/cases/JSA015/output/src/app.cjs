const n = Number(process.argv[2]);
class Account {
  #s = 10;
  move(s) {
    this.#s += s;
  }
  get value() {
    return this.#s;
  }
}
const x = new Account();
x.move(n);
const result = x.value;
console.log(JSON.stringify(result));
