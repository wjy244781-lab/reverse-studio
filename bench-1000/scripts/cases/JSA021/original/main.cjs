const n=Number(process.argv[2]);
function* leaves(list){for(const v of list){if(Array.isArray(v))yield* leaves(v);else yield v}}const result=[...leaves([[n],[1,[2,3]],4])];
console.log(JSON.stringify(result));
