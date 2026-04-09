import { syncGreenhouseToWebflow } from '../src/js/modules/greenhouseSync';

interface Env {
  WEBFLOW_API_TOKEN: string;
}

export async function onRequestPost(context: { env: Env }) {
  try {
    await syncGreenhouseToWebflow(context.env.WEBFLOW_API_TOKEN);
    return new Response('ok', { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return new Response(message, { status: 500 });
  }
}
