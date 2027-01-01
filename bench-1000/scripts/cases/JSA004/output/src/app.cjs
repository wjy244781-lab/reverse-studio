const n = Number(process.argv[2]),
  person = n
    ? {
        account: {
          balance: n,
        },
      }
    : {},
  result = person.account?.balance ?? "unset";
console.log(JSON.stringify(result));
