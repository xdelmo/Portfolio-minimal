import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { submitIndexNow } from '../../../scripts/indexnow.mjs';

export const onSuccess = async ({ constants }) => {
  if (process.env.CONTEXT !== 'production') return;
  try {
    const { count, status } = await submitIndexNow(await readFile(join(constants.PUBLISH_DIR, 'sitemap.xml'), 'utf8'));
    console.log(`indexnow: ${String(count)} URLs sent, HTTP ${String(status)}`);
  } catch (error) {
    console.log(`indexnow: not sent (${String(error)})`);
  }
};
