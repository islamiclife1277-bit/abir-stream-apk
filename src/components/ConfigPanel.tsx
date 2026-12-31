import { RotateCcw } from 'lucide-react';
import type { ProjectConfig } from '../types/project';

interface ConfigPanelProps {
  config: ProjectConfig;
  onChange: (next: ProjectConfig) => void;
  onReset: () => void;
  onInspectFiles: () => void;
}

export function ConfigPanel({ config, onChange, onReset, onInspectFiles }: ConfigPanelProps) {
  const update = <K extends keyof ProjectConfig>(key: K, value: ProjectConfig[K]) => {
    onChange({ ...config, [key]: value });
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-10 space-y-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <h1 className="text-2xl font-semibold tracking-tight text-[#F0F6FC]">
            Project Configuration
          </h1>
          <p className="text-sm leading-relaxed text-[#9BA6B2]">
            Changes immediately regenerate every Gradle script, manifest entry, Kotlin class,
            and workflow file included in the code viewer and ZIP archive.
          </p>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#E6EDF3] bg-[#141923] hover:bg-[#1E2636] border border-[#2C364A] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#8B949E]" aria-hidden="true" />
          Reset Defaults
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="space-y-5">
          <h2 className="text-sm font-semibold text-[#F0F6FC] pb-2 border-b border-[#222938]">
            Identity & Target
          </h2>

          <div className="space-y-1.5">
            <label htmlFor="cfg-app-name" className="block text-xs font-medium text-[#9BA6B2]">
              App name
            </label>
            <input
              id="cfg-app-name"
              type="text"
              value={config.appName}
              onChange={(e) => update('appName', e.target.value)}
              className="w-full px-3.5 py-2 text-sm text-[#F0F6FC] bg-[#121721] border border-[#2C364A] rounded-md focus:outline-none focus:ring-2 focus:ring-[#3B82F6]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="cfg-target-url" className="block text-xs font-medium text-[#9BA6B2]">
              Target WebView URL
            </label>
            <input
              id="cfg-target-url"
              type="url"
              value={config.targetUrl}
              onChange={(e) => update('targetUrl', e.target.value)}
              className="w-full px-3.5 py-2 font-mono text-xs text-[#F0F6FC] bg-[#121721] border border-[#2C364A] rounded-md focus:outline-none focus:ring-2 focus:ring-[#3B82F6]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="cfg-package" className="block text-xs font-medium text-[#9BA6B2]">
              Package name (applicationId)
            </label>
            <input
              id="cfg-package"
              type="text"
              value={config.packageName}
              onChange={(e) => update('packageName', e.target.value)}
              className="w-full px-3.5 py-2 font-mono text-xs text-[#F0F6FC] bg-[#121721] border border-[#2C364A] rounded-md focus:outline-none focus:ring-2 focus:ring-[#3B82F6]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="cfg-domain" className="block text-xs font-medium text-[#9BA6B2]">
              Allowed navigation domain
            </label>
            <input
              id="cfg-domain"
              type="text"
              value={config.allowedDomain}
              onChange={(e) => update('allowedDomain', e.target.value)}
              className="w-full px-3.5 py-2 font-mono text-xs text-[#F0F6FC] bg-[#121721] border border-[#2C364A] rounded-md focus:outline-none focus:ring-2 focus:ring-[#3B82F6]"
            />
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-[#9BA6B2]">
              Domain match mode
            </span>
            <div className="flex items-center gap-1 p-1 bg-[#121721] border border-[#222938] rounded-md">
              <button
                type="button"
                onClick={() => update('matchMode', 'host')}
                className={`flex-1 px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                  config.matchMode === 'host'
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[#9BA6B2] hover:text-[#F0F6FC]'
                }`}
              >
                Strict Host Match
              </button>
              <button
                type="button"
                onClick={() => update('matchMode', 'substring')}
                className={`flex-1 px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                  config.matchMode === 'substring'
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[#9BA6B2] hover:text-[#F0F6FC]'
                }`}
              >
                Substring Contains
              </button>
            </div>
            <p className="text-xs text-[#8B949E]">
              Strict host matching allows {config.allowedDomain} and all subdomains while blocking
              spoofed query parameters like ?ref={config.allowedDomain}.
            </p>
          </div>
        </div>

        <div className="space-y-5">
          <h2 className="text-sm font-semibold text-[#F0F6FC] pb-2 border-b border-[#222938]">
            Android Build & WebView Behavior
          </h2>

          <div className="grid grid-cols-3 gap-3 tabular-nums">
            <div className="space-y-1.5">
              <label htmlFor="cfg-compile-sdk" className="block text-xs font-medium text-[#9BA6B2]">
                Compile SDK
              </label>
              <input
                id="cfg-compile-sdk"
                type="number"
                min={24}
                max={35}
                value={config.compileSdk}
                onChange={(e) => {
                  const val = Number(e.target.value) || 34;
                  onChange({ ...config, compileSdk: val, targetSdk: val });
                }}
                className="w-full px-3 py-2 font-mono text-xs text-[#F0F6FC] bg-[#121721] border border-[#2C364A] rounded-md focus:outline-none focus:ring-2 focus:ring-[#3B82F6]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="cfg-min-sdk" className="block text-xs font-medium text-[#9BA6B2]">
                Min SDK
              </label>
              <input
                id="cfg-min-sdk"
                type="number"
                min={21}
                max={34}
                value={config.minSdk}
                onChange={(e) => update('minSdk', Number(e.target.value) || 24)}
                className="w-full px-3 py-2 font-mono text-xs text-[#F0F6FC] bg-[#121721] border border-[#2C364A] rounded-md focus:outline-none focus:ring-2 focus:ring-[#3B82F6]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="cfg-ver-code" className="block text-xs font-medium text-[#9BA6B2]">
                Version code
              </label>
              <input
                id="cfg-ver-code"
                type="number"
                min={1}
                value={config.versionCode}
                onChange={(e) => update('versionCode', Number(e.target.value) || 1)}
                className="w-full px-3 py-2 font-mono text-xs text-[#F0F6FC] bg-[#121721] border border-[#2C364A] rounded-md focus:outline-none focus:ring-2 focus:ring-[#3B82F6]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="cfg-ver-name" className="block text-xs font-medium text-[#9BA6B2]">
                Version name
              </label>
              <input
                id="cfg-ver-name"
                type="text"
                value={config.versionName}
                onChange={(e) => update('versionName', e.target.value)}
                className="w-full px-3 py-2 font-mono text-xs text-[#F0F6FC] bg-[#121721] border border-[#2C364A] rounded-md focus:outline-none focus:ring-2 focus:ring-[#3B82F6]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="cfg-artifact" className="block text-xs font-medium text-[#9BA6B2]">
                APK artifact name
              </label>
              <input
                id="cfg-artifact"
                type="text"
                value={config.artifactName}
                onChange={(e) => update('artifactName', e.target.value)}
                className="w-full px-3 py-2 font-mono text-xs text-[#F0F6FC] bg-[#121721] border border-[#2C364A] rounded-md focus:outline-none focus:ring-2 focus:ring-[#3B82F6]"
              />
            </div>
          </div>

          <div className="divide-y divide-[#222938] border border-[#222938] rounded-md bg-[#121721]">
            {(
              [
                {
                  key: 'hardwareAccelerated',
                  label: 'Hardware acceleration',
                  hint: 'Required for smooth HTML5 video rendering.',
                },
                {
                  key: 'usesCleartextTraffic',
                  label: 'Allow HTTP cleartext traffic',
                  hint: 'Sets android:usesCleartextTraffic="true" in AndroidManifest.xml.',
                },
                {
                  key: 'blockPopups',
                  label: 'Block window.open popup tabs',
                  hint: 'Overrides onCreateWindow and disables JS auto-open windows.',
                },
                {
                  key: 'fullscreenLandscapeVideo',
                  label: 'Force landscape on fullscreen video',
                  hint: 'Switches to SENSOR_LANDSCAPE inside onShowCustomView.',
                },
              ] as const
            ).map((item) => (
              <label
                key={item.key}
                className="flex items-center justify-between gap-4 px-4 py-3 cursor-pointer"
              >
                <div>
                  <p className="text-sm text-[#E6EDF3]">{item.label}</p>
                  <p className="text-xs text-[#8B949E]">{item.hint}</p>
                </div>
                <input
                  type="checkbox"
                  checked={config[item.key]}
                  onChange={(e) => update(item.key, e.target.checked)}
                  className="w-4 h-4 accent-[#3B82F6] shrink-0 cursor-pointer"
                />
              </label>
            ))}
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={onInspectFiles}
              className="px-4 py-2 text-xs font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              Inspect Updated Files
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
