import { Download, FileCode2, FileCog, FileText, FolderOpen, Menu, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { BuildGuide } from './components/BuildGuide';
import { CodeViewer } from './components/CodeViewer';
import { ConfigPanel } from './components/ConfigPanel';
import { UrlFilterTester } from './components/UrlFilterTester';
import { DEFAULT_CONFIG, type FileGroup, type GeneratedFile, type ProjectConfig } from './types/project';
import { downloadProjectZip, generateAndroidProject } from './utils/androidProjectGenerator';

type ActiveTab = 'files' | 'tester' | 'config' | 'guide';

const GROUP_ORDER: FileGroup[] = ['App Module', 'Root Gradle', 'Resources', 'GitHub Actions'];

function getFileIcon(file: GeneratedFile) {
  if (file.language === 'kotlin') {
    return <FileCode2 className="w-4 h-4 text-[#C084FC] shrink-0" aria-hidden="true" />;
  }
  if (file.language === 'gradle' || file.language === 'yaml') {
    return <FileCog className="w-4 h-4 text-[#60A5FA] shrink-0" aria-hidden="true" />;
  }
  return <FileText className="w-4 h-4 text-[#7EE787] shrink-0" aria-hidden="true" />;
}

export default function App() {
  const [config, setConfig] = useState<ProjectConfig>(DEFAULT_CONFIG);
  const [activeTab, setActiveTab] = useState<ActiveTab>('files');
  const [selectedPath, setSelectedPath] = useState<string>('app/src/main/java/com/cinestream/app/MainActivity.kt');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const files = useMemo(() => generateAndroidProject(config), [config]);

  const activeFile = useMemo(() => {
    const exact = files.find((f) => f.path === selectedPath);
    if (exact) return exact;
    return files[0];
  }, [files, selectedPath]);

  const groupedFiles = useMemo(() => {
    return GROUP_ORDER.map((group) => ({
      group,
      items: files.filter((f) => f.group === group),
    })).filter((g) => g.items.length > 0);
  }, [files]);

  const handleDownloadZip = async () => {
    setDownloading(true);
    try {
      await downloadProjectZip(files, config.appName);
    } finally {
      window.setTimeout(() => setDownloading(false), 300);
    }
  };

  const handleOpenFile = (path: string) => {
    setSelectedPath(path);
    setActiveTab('files');
    setMobileSidebarOpen(false);
  };

  const navItems: { id: ActiveTab; label: string }[] = [
    { id: 'files', label: 'Project Files' },
    { id: 'tester', label: 'URL Filter Tester' },
    { id: 'config', label: 'Configure' },
    { id: 'guide', label: 'Build Guide' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#0D1117] text-[#E6EDF3]">
      <header className="sticky top-0 z-30 h-14 px-5 bg-[#121721] border-b border-[#222938] flex items-center justify-between gap-8">
        <span className="text-base font-semibold tracking-tight text-[#F0F6FC] whitespace-nowrap shrink-0">
          CineStream APK Studio
        </span>

        <nav className="hidden md:flex items-center gap-6 h-full">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`relative h-full inline-flex items-center text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
                  isActive ? 'text-[#F0F6FC]' : 'text-[#8B949E] hover:text-[#E6EDF3]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#3B82F6]" />
                )}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={handleDownloadZip}
          disabled={downloading}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-70 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          {downloading ? 'Preparing ZIP…' : 'Download Project ZIP'}
        </button>
      </header>

      <div className="flex md:hidden items-center justify-between px-4 py-2 bg-[#0F141D] border-b border-[#222938]">
        <div className="flex items-center gap-1 overflow-x-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`px-2.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === item.id
                  ? 'bg-[#1F2937] text-[#F0F6FC]'
                  : 'text-[#8B949E] hover:text-[#E6EDF3]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        {activeTab === 'files' && (
          <button
            type="button"
            onClick={() => setMobileSidebarOpen((v) => !v)}
            aria-label="Toggle file list"
            className="p-1.5 text-[#9BA6B2] hover:text-[#F0F6FC] shrink-0 cursor-pointer"
          >
            {mobileSidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        )}
      </div>

      {activeTab === 'files' && (
        <main className="flex-1 flex min-h-0 relative">
          <aside
            className={`${
              mobileSidebarOpen ? 'flex absolute inset-y-0 left-0 z-20 shadow-2xl' : 'hidden md:flex'
            } w-[280px] shrink-0 flex-col bg-[#111620] border-r border-[#222938]`}
          >
            <div className="px-4 py-3 border-b border-[#222938] flex items-center gap-2">
              <FolderOpen className="w-4 h-4 text-[#60A5FA] shrink-0" aria-hidden="true" />
              <span className="text-xs font-medium text-[#E6EDF3] truncate">
                {config.appName}-android
              </span>
              <span className="ml-auto font-mono text-[11px] text-[#6E7681] tabular-nums">
                {files.length} files
              </span>
            </div>

            <div className="flex-1 overflow-y-auto py-3 space-y-5">
              {groupedFiles.map(({ group, items }) => (
                <div key={group}>
                  <p className="px-4 mb-1.5 text-[11px] font-medium text-[#6E7681]">
                    {group}
                  </p>
                  <ul className="space-y-0.5">
                    {items.map((file) => {
                      const isSelected = activeFile.path === file.path;
                      return (
                        <li key={file.path}>
                          <button
                            type="button"
                            onClick={() => handleOpenFile(file.path)}
                            className={`w-full flex items-center gap-2.5 px-4 py-1.5 text-left text-xs transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-[#1C2536] text-[#F0F6FC] font-medium'
                                : 'text-[#9BA6B2] hover:bg-[#161D2B] hover:text-[#E6EDF3]'
                            }`}
                          >
                            {getFileIcon(file)}
                            <span className="truncate font-mono">{file.name}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>

            <div className="px-4 py-3 border-t border-[#222938] text-[11px] text-[#8B949E] space-y-1 tabular-nums">
              <div className="flex items-center justify-between">
                <span>Target URL</span>
                <span className="font-mono text-[#C9D1D9] truncate max-w-[155px]">
                  {config.targetUrl.replace(/^https?:\/\//, '')}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>SDK / Min</span>
                <span className="font-mono text-[#C9D1D9]">
                  {config.compileSdk} / {config.minSdk}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Allowed host</span>
                <span className="font-mono text-[#C9D1D9] truncate max-w-[155px]">
                  {config.allowedDomain}
                </span>
              </div>
            </div>
          </aside>

          <CodeViewer file={activeFile} />
        </main>
      )}

      {activeTab === 'tester' && (
        <main className="flex-1 overflow-y-auto">
          <UrlFilterTester config={config} />
        </main>
      )}

      {activeTab === 'config' && (
        <main className="flex-1 overflow-y-auto">
          <ConfigPanel
            config={config}
            onChange={setConfig}
            onReset={() => setConfig(DEFAULT_CONFIG)}
            onInspectFiles={() => setActiveTab('files')}
          />
        </main>
      )}

      {activeTab === 'guide' && (
        <main className="flex-1 overflow-y-auto">
          <BuildGuide config={config} files={files} onOpenFile={handleOpenFile} />
        </main>
      )}
    </div>
  );
}
