const {chromium}=require("playwright-core"),{pathToFileURL}=require("node:url"),path=require("node:path"),assert=require("node:assert/strict");
(async()=>{
 const browser=await chromium.launch({channel:"chrome",headless:true});
 try {
 const page=await browser.newPage({viewport:{width:1360,height:890}});
 const errors=[];
 page.on("pageerror",err=>errors.push(err.message));
 const url=pathToFileURL(path.join(__dirname,"report/index.html")).href;
 await page.goto(url);
 const read=async sel=>page.locator(sel).innerText();
 assert.equal(await read("#count"),"1000 例");
 assert.equal(await page.locator("#list tr").count(),20);
 await page.screenshot({path:path.join(__dirname,"report/preview.png")});
 await page.locator("#next").click();
 assert.equal(await read("#page"),"2 / 50");
 await page.locator('[data-tab="行为差异"]').click();
 assert.equal(await read("#count"),"37 例");
 await page.locator("#query").fill("PYA010");
 await page.locator("[data-id=PYA010]").click();
 assert.ok((await read("#body")).includes("128"));
 assert.equal(await page.locator(".pair").count(),3);
 const [proof]=await Promise.all([page.waitForEvent("popup"),page.getByText("恢复报告 ↗",{exact:true}).click()]);
 await proof.waitForLoadState();
 assert.match(proof.url(),/PYA010\/report\.json$/);
 await proof.close();
 await page.locator("#close").click();
 await page.locator('#clear').click();
 await page.locator('#kind').selectOption("JAR");
 await page.locator('#status').selectOption("构建失败");
 assert.equal(await read("#count"),"5 例");
 await page.locator("[data-group=WAT]").click();
 assert.equal(await read("#count"),"60 例");
 await page.setViewportSize({width:390,height:844});
 await page.goto(url+"#PYA005");
 await page.reload();
 assert.ok((await read("#body")).includes("05:06:25"));
 await page.locator("#close").click();
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 assert.equal(errors.length,0,errors.join("\n"));
 console.log("Dashboard OK: all, page 2/50, 37 mismatches, detailed output, raw JSON, 5 failed JARs, 60 WASMs, mobile deep link.");
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
