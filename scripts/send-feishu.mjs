import { resolve } from 'node:path';
import {
  buildFeishuInteractiveCard,
  loadLocalEnv,
  parseArticleMarkdownFile,
  sendFeishuCard,
} from '../src/lib/feishu.ts';

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const fileArg = args.find((arg) => !arg.startsWith('--'));

  if (!fileArg) {
    console.error('Usage: node scripts/send-feishu.mjs <markdown-file> [--dry-run]');
    process.exit(1);
  }

  const repoRoot = resolve(import.meta.dirname, '..');
  const localEnv = loadLocalEnv(resolve(repoRoot, '.env.local'));

  const siteBaseUrl =
    process.env.SITE_BASE_URL ||
    localEnv.SITE_BASE_URL ||
    'https://denniswang-site.vercel.app';
  const webhookUrl =
    process.env.FEISHU_WEBHOOK_URL || localEnv.FEISHU_WEBHOOK_URL || '';

  const absFile = resolve(process.cwd(), fileArg);
  const article = parseArticleMarkdownFile(absFile, siteBaseUrl);
  const cardPayload = buildFeishuInteractiveCard(article);

  if (dryRun) {
    console.log(JSON.stringify(cardPayload, null, 2));
    return;
  }

  if (!webhookUrl) {
    throw new Error(
      'Missing FEISHU_WEBHOOK_URL in environment or .env.local',
    );
  }

  await sendFeishuCard(webhookUrl, cardPayload);
  console.log(`Sent "${article.title}" to Feishu (${article.articleUrl})`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
