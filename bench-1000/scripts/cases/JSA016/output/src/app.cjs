const n = Number(process.argv[2]);
class Parent {
  label() {
    return "item";
  }
}
class Child extends Parent {
  label() {
    return super.label() + "-" + n;
  }
}
const result = new Child().label();
console.log(JSON.stringify(result));
