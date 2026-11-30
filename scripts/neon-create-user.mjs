import {randomUUID} from 'node:crypto';
import {hash} from 'bcryptjs';
import {database,transaction,closeDatabases} from '../lib/neon-db.mjs';
import {hiddenInput} from './hidden-input.mjs';
const settings=await hiddenInput();
try{
 if(typeof settings.email!=='string'||!/^\S+@\S+\.\S+$/.test(settings.email)||settings.email.length>254||
  typeof settings.password!=='string'||settings.password.length<10||Buffer.byteLength(settings.password)>72||
  typeof settings.displayName!=='string'||!settings.displayName.trim()||settings.displayName.length>120||!['admin','teacher'].includes(settings.role))throw Error('INVALID_ACCOUNT');
 const id=randomUUID(),passwordHash=await hash(settings.password,12),db=database(settings.databaseUrl);
 await transaction(db,async client=>{
  await client.query('insert into cms.accounts(id,email,password_hash) values($1,$2,$3)',[id,settings.email.trim().toLowerCase(),passwordHash]);
  await client.query('insert into cms.cms_profiles(id,display_name,role) values($1,$2,$3)',[id,settings.displayName.trim(),settings.role]);
 });
 console.log(JSON.stringify({created:true,role:settings.role}));
}catch(error){console.error(JSON.stringify({created:false,code:error.code||error.message}));process.exitCode=1;}
finally{await closeDatabases();}
