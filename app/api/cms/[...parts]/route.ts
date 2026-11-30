import { handleCms } from '../../../../lib/cms-api.mjs';
import { publicRequest } from '../../../../lib/request-origin.mjs';
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 60;
export const GET = (request: Request) => handleCms(publicRequest(request,{trustProxy:process.env.VERCEL==='1'}), process.env);
export const POST = GET;
export const PATCH = GET;
export const DELETE = GET;
