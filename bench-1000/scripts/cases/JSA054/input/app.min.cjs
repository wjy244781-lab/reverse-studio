const n=Number(process.argv[2]);function apply(e,r){return r?.(e)??e}const result=apply(n,n<0?Math.abs:void 0);console.log(JSON.stringify(result));
