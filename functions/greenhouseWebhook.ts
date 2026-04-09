import { syncGreenhouseToWebflow } from '../src/js/modules/greenhouseSync';

interface Env {
  WEBFLOW_API_TOKEN: string;
}

export async function onRequestPost(context: { env: Env }) {
  await syncGreenhouseToWebflow(context.env.WEBFLOW_API_TOKEN);
  return new Response('ok', { status: 200 });
}
