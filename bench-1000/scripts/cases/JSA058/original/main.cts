const n=Number(process.argv[2]);
type EventName=`order-${number}`;const event:EventName=`order-${n}`;const result=event.toUpperCase();
console.log(JSON.stringify(result));
