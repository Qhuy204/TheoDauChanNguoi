// Next's Node server may use localhost in Request.url. Host comes from the
// incoming request; browsers cannot override it when making a cross-site fetch.
export function publicRequest(request,{trustProxy=false}={}){
 const url=new URL(request.url),host=request.headers.get('host');
 if(host&&!/[\s/\\?#@]/.test(host)){
  try{const parsed=new URL('http://'+host);if(parsed.host.toLowerCase()===host.toLowerCase()){url.hostname=parsed.hostname;url.port=parsed.port;}}catch{}
 }
 const forwarded=request.headers.get('x-forwarded-proto');
 if(trustProxy&&['http','https'].includes(forwarded))url.protocol=forwarded+':';
 return url.href===request.url?request:new Request(url,request);
}
