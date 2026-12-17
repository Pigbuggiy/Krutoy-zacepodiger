const fs=require('fs');let code=require('esbuild').buildSync({entryPoints:['client.js'],bundle:true,write:false,minifyWhitespace:false,format:'iife'}).outputFiles[0].text
fs.writeFileSync('../index.html',fs.readFileSync('shell','utf8')+code.replace(/<\/script/gi,'<\\/script')+'</script></body></html>');fs.copyFileSync('node_modules/three/LICENSE','../THREE-LICENSE.txt')


