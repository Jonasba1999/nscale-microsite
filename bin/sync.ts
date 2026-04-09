import 'dotenv/config';
import { syncGreenhouseToWebflow } from '../src/js/modules/greenhouseSync';

const token = process.env.WEBFLOW_API_TOKEN ?? '';

syncGreenhouseToWebflow(token).catch((error) => {
  console.error('❌ Sync failed:', error instanceof Error ? error.message : error);
  process.exit(1);
});
