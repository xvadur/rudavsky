import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
const root=new URL('../public/autogrimoar/',import.meta.url)
function read(name) {
 if(!/^[a-zA-Z0-9._-]+$/.test(name))throw new Error('Only adjacent files')
 return readFileSync(new URL(name,root),'utf8')
}
const doc=read('index.html')
 .replace("script-src 'self'; style-src 'self' 'unsafe-inline';","script-src 'unsafe-inline'; style-src 'unsafe-inline';")
 .replace(/<link rel="stylesheet" href="(.+?\.css)">/g,(_,name)=>'<style>'+read(name)+'</style>')
 .replace(/<script src="(.+?\.js)"><\/script>/g,(_,name)=>'<script>'+read(name).replace(/<\/script/gi,'<\\/script')+'</script>')
if(/script src=|rel="stylesheet"/.test(doc))throw new Error('Not self contained')
mkdirSync(new URL('../dist/',import.meta.url),{recursive:true})
writeFileSync(new URL('../dist/Autogrimoar.html',import.meta.url),doc)
