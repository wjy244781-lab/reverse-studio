const n=Number(process.argv[2]),defaults={width:3,height:4},update={width:n},result={...defaults,...update};console.log(JSON.stringify(result));
