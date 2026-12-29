import {hashPassword} from '../server/auth.js';
import {stdin,stdout} from 'node:process';
if(!stdin.isTTY){console.error('Use an interactive terminal. The password is not echoed.');process.exit(1);}
stdout.write('New admin password (at least 16 characters): ');
stdin.setRawMode(true);stdin.resume();stdin.setEncoding('utf8');let pw='';
stdin.on('data',chunk=>{for(const c of chunk){
 if(c==='\u0003'){stdout.write('\n');process.exit(1);}
 if(c==='\r'||c==='\n'){stdin.setRawMode(false);stdin.pause();stdout.write('\n');if(pw.length<16){console.error('Use at least 16 characters.');process.exit(1);}console.log(hashPassword(pw));process.exit(0);}
 if(c==='\x7f'){pw=pw.slice(0,-1);}else if(c>=' '){pw+=c;}
}});
