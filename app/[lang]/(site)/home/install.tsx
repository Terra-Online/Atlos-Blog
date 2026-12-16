'use client';

import { useEffect, useState } from 'react';

const command = 'npm install @opendfieldmap/sdk';
const labels = {
  en: ['Copy command', 'Copy AI prompt', 'Copied', 'Integrate the Wuling map into this project using its existing framework and package manager.'],
  'zh-cn': ['复制命令', '复制 AI 提示词', '已复制', '请沿用当前项目的框架和包管理器，接入武陵地图。'],
  'zh-hk': ['複製指令', '複製 AI 提示詞', '已複製', '請沿用目前專案的框架和套件管理器，接入武陵地圖。'],
  ja: ['コマンドをコピー', 'AI プロンプトをコピー', 'コピーしました', '既存のフレームワークとパッケージマネージャーを使って、このプロジェクトに武陵の地図を組み込んでください。'],
  ko: ['명령어 복사', 'AI 프롬프트 복사', '복사됨', '현재 프로젝트의 프레임워크와 패키지 관리자를 사용해 무릉 지도를 추가해 주세요.'],
  ru: ['Скопировать команду', 'Скопировать промпт для ИИ', 'Скопировано', 'Встрой карту Улина в проект, используя его фреймворк и пакетный менеджер.'],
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
https://github.com/Terra-Online/OEM-SDK/blob/HEAD/docs/api.md
${command}
<div id="map" style="height: 480px"></div>

import { createOEMWidget } from '@opendfieldmap/sdk';
import '@opendfieldmap/sdk/style.css';

const widget = await createOEMWidget('#map', { region: 'WL', markerTypes: '*', zoom: 2 });
// On unmount:
widget.destroy();`;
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
