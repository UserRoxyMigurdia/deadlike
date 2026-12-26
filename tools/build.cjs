'use strict';
// Build the entire game from the editable scripts and soundtrack. No package install.
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=(file,encoding='utf8')=>fs.readFileSync(path.join(root,file),encoding);
const standAlone=read('index.html').replace(/<script src="(src\/\w+\.js)"><\/script>/g,(_,file)=>{
  let js=read(file);
  if(file==='src/sound.js')js=js.replace('assets/rush.mp3','data:audio/mpeg;base64,'+read('assets/rush.mp3','base64'));
  return '<script>\n'+js+'\n</script>';
});
if(standAlone.includes('<script src')||!standAlone.includes('data:audio/mpeg;base64,'))throw Error('Incomplete standalone build');
fs.writeFileSync(path.join(root,'烬速.html'),standAlone);
console.log('Built 烬速.html ('+Buffer.byteLength(standAlone)+' bytes)');
