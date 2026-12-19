import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { cases, chapters, notePlaceholders, profile, services } from '@/data/site';

const root = process.cwd();

describe('Task 1: scaffold, site config, assets, and migrated daily article', () => {
  it('configures profile with public GitHub link and empty email', () => {
    expect(profile.name).toBe('Dennis');
    expect(profile.email).toBe('');
    expect(profile.links).toEqual([
      { label: 'GitHub', url: 'https://github.com/wjunlove123' },
    ]);
  });

  it('defines 6 chapters, 4 services including AI 工程与智能运维, RiskHub case, and 4 note placeholders', () => {
    expect(chapters).toHaveLength(6);
    expect(services).toHaveLength(4);
    expect(services[3]?.title).toBe('AI 工程与智能运维');
    expect(cases.map((c) => c.title)).toContain('RiskHub');
    expect(notePlaceholders).toHaveLength(4);
  });

  it('includes migrated static assets and SRE daily article with non-zero size', () => {
    const requiredFiles = [
      'public/assets/favicon.svg',
      'public/assets/server-corridor.png',
      'public/assets/sre-daily/2026-11-01-cover.webp',
      'public/assets/sre-daily/2026-11-01-alert-to-root-cause.webp',
      'public/assets/sre-daily/2026-11-01-chaos.webp',
      'content/daily/2026-11-01-sre-alert-to-root-cause.md',
      'content/notes/.gitkeep',
    ];

    for (const relPath of requiredFiles) {
      const absPath = resolve(root, relPath);
      expect(existsSync(absPath), `Missing ${relPath}`).toBe(true);
      if (!relPath.endsWith('.gitkeep')) {
        expect(statSync(absPath).size, `Empty ${relPath}`).toBeGreaterThan(0);
      }
    }
  });

  it('includes bespoke risograph illustrations and black-red favicon', () => {
    const risoAssets = [
      'public/assets/riso/hero-desk-lamp.png',
      'public/assets/riso/spot-services.png',
      'public/assets/riso/spot-practice.png',
      'public/assets/riso/spot-opensource.png',
      'public/assets/riso/spot-notes.png',
      'public/assets/riso/spot-contact.png',
    ];

    for (const relPath of risoAssets) {
      const absPath = resolve(root, relPath);
      expect(existsSync(absPath), `Missing ${relPath}`).toBe(true);
      expect(statSync(absPath).size, `Empty ${relPath}`).toBeGreaterThan(0);
    }

    const favicon = readFileSync(resolve(root, 'public/assets/favicon.svg'), 'utf8');
    expect(favicon).toContain('#161415');
    expect(favicon).toContain('#d92626');
  });

  it('provides bilingual README.md and README.en.md linking to each other and documenting core commands', () => {
    const zhPath = resolve(root, 'README.md');
    const enPath = resolve(root, 'README.en.md');
    expect(existsSync(zhPath), 'Missing README.md').toBe(true);
    expect(existsSync(enPath), 'Missing README.en.md').toBe(true);

    const zh = readFileSync(zhPath, 'utf8');
    const en = readFileSync(enPath, 'utf8');

    expect(zh).toContain('[English](README.en.md)');
    expect(en).toContain('[中文](README.md)');

    for (const token of [
      'https://denniswang-site.vercel.app',
      'content/daily',
      'content/notes',
      'npm run dev',
      'npm test',
      'npm run build',
    ]) {
      expect(zh).toContain(token);
      expect(en).toContain(token);
    }
  });
});
