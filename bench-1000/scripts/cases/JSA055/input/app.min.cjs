const n=Number(process.argv[2]);function twice(t){return typeof t=="number"?2*t:t+t}const result=[twice(n),twice("ok")];console.log(JSON.stringify(result));
