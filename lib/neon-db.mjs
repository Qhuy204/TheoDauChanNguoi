import pg from 'pg';

// Parse explicitly so sslmode=require cannot disable certificate verification.
export function connectionOptions(connectionString) {
  const url=new URL(connectionString);
  if(!['postgres:','postgresql:'].includes(url.protocol))throw new Error('Invalid database URL');
  return {host:url.hostname,port:Number(url.port||5432),database:decodeURIComponent(url.pathname.slice(1)),
    user:decodeURIComponent(url.username),password:decodeURIComponent(url.password),
    ssl:{rejectUnauthorized:true},enableChannelBinding:true,
    connectionTimeoutMillis:15000,statement_timeout:15000,query_timeout:20000};
}
const pools=new Map();
export function database(connectionString) {
  let pool=pools.get(connectionString);
  if(!pool){pool=new pg.Pool({...connectionOptions(connectionString),max:3,idleTimeoutMillis:10000,allowExitOnIdle:true});
    pool.on('error',()=>{});pools.set(connectionString,pool);}
  return pool;
}
export async function transaction(pool,work){
  const client=await pool.connect();
  try{await client.query('begin');const result=await work(client);await client.query('commit');return result;}
  catch(error){await client.query('rollback').catch(()=>{});throw error;}
  finally{client.release();}
}
export async function closeDatabases(){await Promise.all([...pools.values()].map(pool=>pool.end()));pools.clear();}
