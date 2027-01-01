const {chromium}=require("playwright"),fs=require("fs");
const launch=async()=>await chromium.launch({executablePath:await require('@sparticuz/chromium').executablePath(),args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
module.exports={launch}
