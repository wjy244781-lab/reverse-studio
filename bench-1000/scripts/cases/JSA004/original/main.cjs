const n=Number(process.argv[2]);
const person=n?{account:{balance:n}}:{};const result=person.account?.balance??"unset";
console.log(JSON.stringify(result));
