import {spawn} from 'node:child_process';
import {resolve} from 'node:path';
import {open,unlink} from 'node:fs/promises';

const url = new URL(process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL || '');
if (!['postgres:','postgresql:'].includes(url.protocol)) throw new Error('Cần DATABASE_URL_UNPOOLED hoặc DATABASE_URL.');
if (!process.argv[2]) throw new Error('Chỉ định đường dẫn đến tệp .dump nằm ngoài repository.');
const target = resolve(process.argv[2]);
const file = await open(target,'wx',0o600);
let succeeded = false;
try {
  const host = url.hostname.replace(/-pooler(?=\.)/,'');
  const command = spawn('pg_dump',['--format=custom','--schema=cms','--no-owner','--no-privileges'],{
    stdio:['ignore',file.fd,'inherit'],
    env:{...process.env,PGHOST:host,PGPORT:url.port || '5432',PGUSER:decodeURIComponent(url.username),
      PGDATABASE:decodeURIComponent(url.pathname.slice(1)),PGPASSWORD:decodeURIComponent(url.password),
      PGSSLMODE:'verify-full',PGSSLROOTCERT:'system',PGCONNECT_TIMEOUT:'15'},
  });
  await new Promise((accept,reject)=>{
    command.once('error',reject);
    command.once('close',code=>code===0?accept():reject(new Error('pg_dump kết thúc với lỗi '+code)));
  });
  succeeded = true;
  console.log('Đã lưu bản sao lưu CMS.');
} finally {
  await file.close();
  if (!succeeded) await unlink(target);
}
