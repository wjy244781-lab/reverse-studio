const n=Number(process.argv[2]);
class Account{#amount=10;move(v){this.#amount+=v}get value(){return this.#amount}}const x=new Account();x.move(n);const result=x.value;
console.log(JSON.stringify(result));
