import { Check, Copy, Download } from 'lucide-react';
import { useState } from 'react';
import type { GeneratedFile } from '../types/project';
import { downloadSingleFile } from '../utils/androidProjectGenerator';
import { getLanguageLabel, highlightLine } from '../utils/syntaxHighlight';

interface CodeViewerProps {
  file: GeneratedFile;
}

export function CodeViewer({ file }: CodeViewerProps) {
  const [copied, setCopied] = useState(false);

  const lines = file.content.replace(/\n$/, '').split('\n');
  const byteSize = new TextEncoder().encode(file.content).length;
  const formattedSize =
    byteSize >= 1024 ? `${(byteSize / 1024).toFixed(1)} KB` : `${byteSize} B`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(file.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = file.content;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <section className="flex flex-col flex-1 min-w-0 bg-[#0A0E14]">
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 bg-[#121721] border-b border-[#222938]">
        <div className="min-w-0">
          <h2 className="font-mono text-sm font-medium text-[#F0F6FC] truncate">
            {file.path}
          </h2>
          <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-[#8B949E] tabular-nums">
            <span>{getLanguageLabel(file.language)}</span>
            <span aria-hidden="true">·</span>
            <span>{lines.length} lines</span>
            <span aria-hidden="true">·</span>
            <span>{formattedSize}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#E6EDF3] bg-[#1A2130] hover:bg-[#242D40] border border-[#2C364A] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#3FB950]" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-[#8B949E]" aria-hidden="true" />
                Copy Code
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => downloadSingleFile(file)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#E6EDF3] bg-[#1A2130] hover:bg-[#242D40] border border-[#2C364A] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
          >
            <Download className="w-3.5 h-3.5 text-[#8B949E]" aria-hidden="true" />
            Download File
          </button>
        </div>
      </div>

      <p className="px-5 py-2.5 text-xs leading-relaxed text-[#9BA6B2] bg-[#0F141D] border-b border-[#1E2534]">
        {file.summary}
      </p>

      <div className="flex-1 overflow-auto">
        <table className="w-full border-collapse font-mono text-[13px] leading-[1.65]">
          <tbody>
            {lines.map((line, index) => (
              <tr key={index} className="hover:bg-[#141A24]/80">
                <td className="w-12 min-w-12 select-none pr-4 pl-4 text-right align-top text-[#4F5A6A] tabular-nums">
                  {index + 1}
                </td>
                <td className="pr-6 align-top whitespace-pre text-[#E6EDF3]">
                  {line.length === 0 ? ' ' : highlightLine(line, file.language)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
