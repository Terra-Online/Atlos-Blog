'use client';

import { useEffect, useState } from 'react';

const command = 'npm install @opendfieldmap/sdk';
const labels = {
  en: ['Copy command', 'Copy AI prompt', 'Copied', 'Help me integrate Open Endfield Map into this project. Answer in English.'],
  'zh-cn': ['复制命令', '复制 AI 提示词', '已复制', '请在当前项目中接入 Open Endfield Map，用简体中文讲解。'],
  'zh-hk': ['複製指令', '複製 AI 提示詞', '已複製', '請在目前的專案中整合 Open Endfield Map，使用繁體中文說明。'],
  ja: ['コマンドをコピー', 'AI プロンプトをコピー', 'コピーしました', 'このプロジェクトに Open Endfield Map を組み込み、日本語で説明してください。'],
  ko: ['명령어 복사', 'AI 프롬프트 복사', '복사됨', '현재 프로젝트에 Open Endfield Map을 연동하고 한국어로 설명해 주세요.'],
  ru: ['Скопировать команду', 'Скопировать промпт для ИИ', 'Скопировано', 'Интегрируй Open Endfield Map в этот проект и объясни шаги по-русски.'],
};

export function Install({ lang }: { lang: keyof typeof labels }) {
  const [copy, prompt, done, task] = labels[lang];
  const [copied, setCopied] = useState<number>();
  const [manual, setManual] = useState('');
  useEffect(() => {
    if (copied === undefined) return;
    const timer = setTimeout(() => setCopied(undefined), 1800);
    return () => clearTimeout(timer);
  }, [copied]);

  async function write(index: number) {
    const text = index === 0 ? command : `${task}
1. Inspect the host project's README, package.json, lockfile, framework, rendering model and target page. Identify the map's purpose from the project and my requirements. Ask only about missing choices that affect the integration. Do not assume a region or show every marker by default.

2. Check the official repository and npm release before coding.
https://github.com/Terra-Online/OEM-SDK
https://github.com/Terra-Online/OEM-SDK/blob/main/docs/api.md
https://github.com/Terra-Online/OEM-SDK/blob/main/examples/basic/main.ts
https://www.npmjs.com/package/@opendfieldmap/sdk
For React, also check https://www.npmjs.com/package/@opendfieldmap/react
Read the README, relevant package manifests and exported types. Compare the installed or selected release with the docs. Prefer that release's public exports and types if main differs. Flag anything you cannot verify.

3. Prepare the environment. Check runtime and peer dependencies, choose the SDK or React wrapper to match this app, and show the exact install and dev commands for its package manager. Reuse existing dependencies and preserve the lockfile format.

4. Explain the relevant options with their accepted values, defaults and your choices. Cover region, floor, locale, center (x/z), zoom, markerTypes and customPoints. Check IDs against published data. Distinguish creation options from updates via setOptions.

5. Implement the smallest working integration in the target page. Import the stylesheet once, give the container a height, initialize only in the browser after mounting, and clean up on unmount. Handle async errors and remounts. Check resource URLs, CORS, attribution and license requirements. See https://sdk.opendfieldmap.org/demo/ for interactive examples.

6. Run the project's checks and verify map loading, marker visibility, resizing and navigation away and back. Report changed files, commands, versions, results and anything still untested. If you cannot edit the project, provide file-specific changes and verification steps.`;
    try {
      await navigator.clipboard.writeText(text);
      setManual('');
      setCopied(index);
    } catch {
      setCopied(undefined);
      setManual(text);
    }
  }

  return (
    <>
      <div className="install-line">
        <span aria-hidden>$</span>
        <code>{command}</code>

        {[copy, prompt].map((label, index) => (
          <button
            key={label}
            type="button"
            aria-label={label}
            title={label}
            data-icon={copied === index ? 'done' : index === 0 ? 'copy' : 'prompt'}
            onClick={() => write(index)}
          />
        ))}
        <span role="status" className="sr-only">{copied !== undefined && done}</span>
      </div>
      {manual && <textarea aria-label={manual === command ? copy : prompt} readOnly value={manual} onFocus={e => e.target.select()} />}
    </>
  );
}
