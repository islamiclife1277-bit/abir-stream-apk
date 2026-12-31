import { CheckCircle2, ShieldAlert, ArrowRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { MatchMode, ProjectConfig } from '../types/project';

interface UrlFilterTesterProps {
  config: ProjectConfig;
}

interface EvaluationResult {
  allowed: boolean;
  reason: string;
  scheme: string;
  host: string;
  returnValue: boolean;
}

function evaluateUrl(rawUrl: string, allowedDomain: string, matchMode: MatchMode): EvaluationResult {
  const domain = allowedDomain.trim().toLowerCase() || 'vercel.app';
  const trimmed = rawUrl.trim();

  if (!trimmed) {
    return {
      allowed: false,
      reason: 'Empty URL cannot be loaded.',
      scheme: '—',
      host: '—',
      returnValue: true,
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      allowed: false,
      reason: 'Malformed URI string rejected before loading.',
      scheme: 'invalid',
      host: 'invalid',
      returnValue: true,
    };
  }

  const scheme = parsed.protocol.replace(':', '').toLowerCase();
  const host = parsed.hostname.toLowerCase();

  if (scheme !== 'http' && scheme !== 'https') {
    return {
      allowed: false,
      reason: `Non-HTTP scheme "${scheme}:" is blocked to prevent external app or intent redirects.`,
      scheme,
      host: host || 'none',
      returnValue: true,
    };
  }

  if (matchMode === 'host') {
    const matched = host === domain || host.endsWith(`.${domain}`);
    return {
      allowed: matched,
      reason: matched
        ? `Host "${host}" strictly matches "${domain}" or "*.${domain}".`
        : `Host "${host}" does not match "${domain}". Redirect is blocked even if "${domain}" appears in the path or query string.`,
      scheme,
      host,
      returnValue: !matched,
    };
  }

  const matched = trimmed.toLowerCase().includes(domain);
  return {
    allowed: matched,
    reason: matched
      ? `Full URL contains "${domain}" (substring match).`
      : `Full URL does not contain "${domain}". Redirect is blocked.`,
    scheme,
    host,
    returnValue: !matched,
  };
}

export function UrlFilterTester({ config }: UrlFilterTesterProps) {
  const [testUrl, setTestUrl] = useState(config.targetUrl);
  const domain = config.allowedDomain.trim().toLowerCase() || 'vercel.app';

  const presets = useMemo(
    () => [
      { label: 'Target app', url: config.targetUrl },
      { label: 'Stream route', url: `https://abir-stream.${domain}/watch/movie-123` },
      { label: 'External ad popup', url: 'https://popads-network.xyz/offer?cid=9941' },
      { label: 'Query spoof attempt', url: `https://evil-redirect.com/?ref=${domain}` },
      { label: 'Intent hijack', url: 'intent://play.google.com/store/apps#Intent;end' },
    ],
    [config.targetUrl, domain]
  );

  const activeResult = evaluateUrl(testUrl, domain, config.matchMode);
  const hostResult = evaluateUrl(testUrl, domain, 'host');
  const substringResult = evaluateUrl(testUrl, domain, 'substring');

  return (
    <div className="max-w-5xl mx-auto px-6 py-10 space-y-10">
      <div className="space-y-2 max-w-2xl">
        <h1 className="text-2xl font-semibold tracking-tight text-[#F0F6FC]">
          URL Filter & Redirect Simulator
        </h1>
        <p className="text-sm leading-relaxed text-[#9BA6B2]">
          Test how <span className="font-mono text-[#E6EDF3]">MainActivity.kt</span> evaluates
          navigation requests inside <span className="font-mono text-[#E6EDF3]">shouldOverrideUrlLoading</span>{' '}
          against your active domain rule (<span className="font-mono text-[#E6EDF3]">{domain}</span>).
        </p>
      </div>

      <div className="space-y-4">
        <label htmlFor="url-test-input" className="block text-xs font-medium text-[#9BA6B2]">
          Test URL
        </label>
        <input
          id="url-test-input"
          type="text"
          value={testUrl}
          onChange={(e) => setTestUrl(e.target.value)}
          placeholder="https://abir-stream.vercel.app/"
          className="w-full px-4 py-3 font-mono text-sm text-[#F0F6FC] bg-[#121721] border border-[#2C364A] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3B82F6] focus:border-transparent"
        />

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-[#8B949E] mr-1">Try sample:</span>
          {presets.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => setTestUrl(preset.url)}
              className="px-3 py-1.5 text-xs font-medium text-[#C9D1D9] bg-[#141923] hover:bg-[#1E2636] border border-[#222938] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-[#121721] border border-[#222938] rounded-lg divide-y divide-[#222938]">
        <div className="px-6 py-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {activeResult.allowed ? (
              <CheckCircle2 className="w-5 h-5 text-[#3FB950] shrink-0" aria-hidden="true" />
            ) : (
              <ShieldAlert className="w-5 h-5 text-[#F85149] shrink-0" aria-hidden="true" />
            )}
            <div>
              <p className="text-base font-semibold text-[#F0F6FC]">
                {activeResult.allowed ? 'Allowed inside WebView' : 'Blocked by WebViewClient'}
              </p>
              <p className="text-xs text-[#9BA6B2] mt-0.5">{activeResult.reason}</p>
            </div>
          </div>

          <div className="font-mono text-xs text-[#C9D1D9] tabular-nums flex items-center gap-2 shrink-0">
            <span className="text-[#8B949E]">returns</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#4F5A6A]" aria-hidden="true" />
            <span className={activeResult.returnValue ? 'text-[#F85149]' : 'text-[#3FB950]'}>
              {String(activeResult.returnValue)}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#222938]">
          <div className="px-6 py-4">
            <p className="text-xs text-[#8B949E]">Parsed scheme</p>
            <p className="font-mono text-sm text-[#E6EDF3] mt-1">{activeResult.scheme}</p>
          </div>
          <div className="px-6 py-4">
            <p className="text-xs text-[#8B949E]">Parsed host</p>
            <p className="font-mono text-sm text-[#E6EDF3] mt-1 break-all">{activeResult.host}</p>
          </div>
          <div className="px-6 py-4">
            <p className="text-xs text-[#8B949E]">Active rule mode</p>
            <p className="font-mono text-sm text-[#E6EDF3] mt-1">
              {config.matchMode === 'host' ? 'Strict host match' : 'Substring contains'}
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-[#F0F6FC]">
          Match strategy comparison
        </h2>
        <div className="overflow-x-auto border border-[#222938] rounded-lg">
          <table className="w-full text-left border-collapse text-sm">
            <thead className="bg-[#121721] border-b border-[#222938] text-xs text-[#8B949E]">
              <tr>
                <th className="px-5 py-3 font-medium">Strategy</th>
                <th className="px-5 py-3 font-medium">Kotlin check</th>
                <th className="px-5 py-3 font-medium">Result for this URL</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#222938] bg-[#0D1117]">
              <tr>
                <td className="px-5 py-3.5 text-[#E6EDF3] font-medium whitespace-nowrap">
                  Host match (Recommended)
                </td>
                <td className="px-5 py-3.5 font-mono text-xs text-[#A5D6FF]">
                  {`host == "${domain}" || host.endsWith(".${domain}")`}
                </td>
                <td className="px-5 py-3.5 whitespace-nowrap">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                      hostResult.allowed ? 'text-[#3FB950]' : 'text-[#F85149]'
                    }`}
                  >
                    {hostResult.allowed ? (
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    {hostResult.allowed ? 'Allowed' : 'Blocked'}
                  </span>
                </td>
              </tr>
              <tr>
                <td className="px-5 py-3.5 text-[#E6EDF3] font-medium whitespace-nowrap">
                  Substring match
                </td>
                <td className="px-5 py-3.5 font-mono text-xs text-[#A5D6FF]">
                  {`uri.toString().lowercase().contains("${domain}")`}
                </td>
                <td className="px-5 py-3.5 whitespace-nowrap">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                      substringResult.allowed ? 'text-[#3FB950]' : 'text-[#F85149]'
                    }`}
                  >
                    {substringResult.allowed ? (
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    {substringResult.allowed ? 'Allowed' : 'Blocked'}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
