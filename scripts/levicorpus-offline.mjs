import {build} from 'vite'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
const entry=resolve('levi-offline.jsx')
const jsx=`
import React,{useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/eb-garamond'
import './src/style.css'
import Levi from './src/Levi.jsx'
import Ultimatum from './src/Ultimatum.jsx'
import Integration from './src/Integration.jsx'
const valid=['levicorpus','222','vyhrazky','integracia']
const get=()=>location.hash.slice(2)||'levicorpus'
function Reader(){
 const [path,to]=useState(get)
 useEffect(()=>{
  function go(){to(get());window.scrollTo(0,0)}
  function links(e){
   const a=e.target.closest('a'),h=a?.getAttribute('href')||''
   if(h.startsWith('#/')&&!valid.includes(h.split('/')[1])){e.preventDefault();window.open('https://rudavsky.xvadur.com/'+h,'_blank','noopener')}
  }
  window.addEventListener('hashchange',go);document.addEventListener('click',links)
  return ()=>{window.removeEventListener('hashchange',go);document.removeEventListener('click',links)}
 },[])
 const [r,initial]=path.split('/')
 const tools=<div className="tools"><a className="return" href="#/levicorpus">XVADUR · 31.12.2026</a><a href="https://rudavsky.xvadur.com/" className="minor" target="_blank" rel="noopener">Online atlas ↗</a></div>
 return <main key={path}>{r==='integracia'?<Integration tools={tools}/>:<Levi route={valid.includes(r)?r:'levicorpus'} initial={initial} tools={tools} quotes={<Ultimatum/>}/>}</main>
}
createRoot(document.getElementById('root')).render(<Reader/>)
`
const res=await build({plugins:[{name:'levi-offline',resolveId:id=>id===entry?entry:null,load:id=>id===entry?jsx:null}],build:{write:false,assetsInlineLimit:1000000,cssCodeSplit:false,rolldownOptions:{input:entry,output:{codeSplitting:false}}}})
const items=(Array.isArray(res)?res:[res]).flatMap(b=>b.output)
const scripts=items.filter(o=>o.type==='chunk')
if(scripts.length!==1)throw Error('offline: expected a single bundle')
let css=items.filter(o=>o.fileName.endsWith('.css')).map(o=>o.source).join(' ')
css=css.replaceAll('/art/sky.webp','data:image/webp;base64,'+readFileSync('public/art/sky.webp').toString('base64'))
const code=scripts[0].code.replaceAll('</script','<\\/script')
const page='<!doctype html><html lang="sk"><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Levicorpus · XVADUR · 31.12.2026</title><style>'+css+'</style><div id="root"></div><script type="module">'+code+'</script></html>'
mkdirSync('diela',{recursive:true})
writeFileSync('diela/Levicorpus.html',page)
