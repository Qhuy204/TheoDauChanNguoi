import {handleMuseum} from '../../../../lib/museum-api.mjs';
import {publicRequest} from '../../../../lib/request-origin.mjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export function GET(request: Request) {
  return handleMuseum(publicRequest(request,{trustProxy:process.env.VERCEL === '1'}),process.env);
}

export const POST = GET;
