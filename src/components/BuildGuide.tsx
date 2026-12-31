import { Check, Copy, ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import type { GeneratedFile, ProjectConfig } from '../types/project';

interface BuildGuideProps {
  config: ProjectConfig;
  files: GeneratedFile[];
  onOpenFile: (path: string) => void;
}

export function BuildGuide({ config, files, onOpenFile }: BuildGuideProps) {
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const steps = [
    {
      index: '01',
      title: 'Download and extract the project archive',
      description:
        'Click Download Project ZIP in the header and unzip it into a new folder on your computer. The archive already includes settings.gradle.kts, build.gradle.kts, the app module, resources, and .github/workflows/build-apk.yml.',
      command: null,
    },
    {
      index: '02',
      title: 'Push the project to a GitHub repository',
      description:
        'Create an empty repository on GitHub, open a terminal inside the extracted folder, and push to main:',
      command: `git init
git add .
git commit -m "Add ${config.appName} Android WebView project"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main`,
    },
    {
      index: '03',
      title: 'Download app-debug.apk from GitHub Actions',
      description:
        'Open the Actions tab in your repository. The "Build Android APK" workflow starts automatically on ubuntu-latest with Temurin Java 17, Android SDK ' +
        config.compileSdk +
        ', and Gradle 8.6. Once complete, open the workflow run and download the ' +
        config.artifactName +
        ' artifact.',
      command: null,
    },
    {
      index: '04',
      title: 'Optional local build in Android Studio',
      description:
        'You can also open the extracted directory directly in Android Studio (Koala or newer), let Gradle sync, and build via Build > Build Bundle(s) / APK(s) > Build APK(s) or run:',
      command: 'gradle assembleDebug',
    },
  ];

  const primaryFiles = files.filter((f) => f.isPrimaryDeliverable);

  const copyCommand = async (idx: number, cmd: string) => {
    try {
      await navigator.clipboard.writeText(cmd);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = cmd;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedIdx(idx);
    window.setTimeout(() => setCopiedIdx(null), 1600);
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-10 space-y-12">
      <div className="space-y-2 max-w-2xl">
        <h1 className="text-2xl font-semibold tracking-tight text-[#F0F6FC]">
          GitHub Actions APK Build Guide
        </h1>
        <p className="text-sm leading-relaxed text-[#9BA6B2]">
          No local Android SDK or binary Gradle wrapper JAR is required. The workflow uses{' '}
          <span className="font-mono text-[#E6EDF3]">gradle/actions/setup-gradle@v3</span> to
          install Gradle 8.6 directly on the runner and produce{' '}
          <span className="font-mono text-[#E6EDF3]">app/build/outputs/apk/debug/app-debug.apk</span>.
        </p>
      </div>

      <div className="divide-y divide-[#222938] border-t border-b border-[#222938]">
        {steps.map((step, idx) => (
          <div key={step.index} className="py-6 grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-4 space-y-1">
              <span className="font-mono text-xs text-[#60A5FA] tabular-nums">
                {step.index}.
              </span>
              <h2 className="text-base font-semibold text-[#F0F6FC]">{step.title}</h2>
            </div>

            <div className="md:col-span-8 space-y-3">
              <p className="text-sm leading-relaxed text-[#9BA6B2]">{step.description}</p>
              {step.command && (
                <div className="relative bg-[#0A0E14] border border-[#222938] rounded-md">
                  <pre className="p-4 pr-14 overflow-x-auto font-mono text-xs leading-relaxed text-[#E6EDF3]">
                    {step.command}
                  </pre>
                  <button
                    type="button"
                    onClick={() => copyCommand(idx, step.command!)}
                    aria-label="Copy command"
                    className="absolute top-2.5 right-2.5 p-1.5 text-[#8B949E] hover:text-[#F0F6FC] bg-[#141923] border border-[#222938] rounded transition-colors cursor-pointer"
                  >
                    {copiedIdx === idx ? (
                      <Check className="w-3.5 h-3.5 text-[#3FB950]" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-4">
        <h2 className="text-base font-semibold text-[#F0F6FC]">
          Requested Deliverables Included
        </h2>
        <div className="overflow-x-auto border border-[#222938] rounded-lg">
          <table className="w-full text-left border-collapse text-sm">
            <thead className="bg-[#121721] border-b border-[#222938] text-xs text-[#8B949E]">
              <tr>
                <th className="px-5 py-3 font-medium">File path</th>
                <th className="px-5 py-3 font-medium">Responsibility</th>
                <th className="px-5 py-3 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#222938] bg-[#0D1117]">
              {primaryFiles.map((file) => (
                <tr key={file.path} className="hover:bg-[#141923]/60">
                  <td className="px-5 py-3 font-mono text-xs text-[#A5D6FF] whitespace-nowrap">
                    {file.path}
                  </td>
                  <td className="px-5 py-3 text-xs text-[#9BA6B2]">{file.summary}</td>
                  <td className="px-5 py-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onOpenFile(file.path)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#60A5FA] hover:text-[#93C5FD] transition-colors cursor-pointer"
                    >
                      Open
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
