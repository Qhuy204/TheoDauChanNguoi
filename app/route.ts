import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {homeWithAuthView} from '../lib/auth-view.mjs';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
let template:Promise<string> | undefined;
export async function GET(request:Request) {
  template ??= readFile(path.join(process.cwd(),'app/home.html'),'utf8').catch(error=>{template=undefined;throw error;});
  return homeWithAuthView(await template,request);
}
