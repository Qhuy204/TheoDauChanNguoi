// Retained local preview/check process; credentials are read through hidden stdin.
import {hiddenInput} from './hidden-input.mjs';
import {spawn} from 'node:child_process';
const settings=await hiddenInput();
if(typeof settings.databaseUrl!=='string')throw Error('DATABASE_URL is required');
const [mode='start',...args]=process.argv.slice(2);
const env={...process.env,DATABASE_URL:settings.databaseUrl};
const child=spawn(process.execPath,mode==='check'?['scripts/neon-check.mjs',...args]:['node_modules/next/dist/bin/next',mode,...args],{env,stdio:'inherit'});
child.on('exit',code=>{process.exitCode=code||0;});
