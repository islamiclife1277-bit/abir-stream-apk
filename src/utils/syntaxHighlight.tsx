import type { ReactNode } from 'react';
import type { FileLanguage } from '../types/project';

const KOTLIN_KEYWORDS = new Set([
  'package',
  'import',
  'class',
  'object',
  'companion',
  'private',
  'override',
  'fun',
  'val',
  'var',
  'const',
  'if',
  'else',
  'when',
  'return',
  'true',
  'false',
  'null',
  'this',
  'super',
  'with',
  'apply',
]);

const GRADLE_KEYWORDS = new Set([
  'plugins',
  'id',
  'version',
  'apply',
  'false',
  'true',
  'android',
  'defaultConfig',
  'buildTypes',
  'release',
  'compileOptions',
  'kotlinOptions',
  'dependencies',
  'implementation',
  'pluginManagement',
  'dependencyResolutionManagement',
  'repositories',
  'google',
  'mavenCentral',
  'gradlePluginPortal',
  'content',
  'includeGroupByRegex',
  'repositoriesMode',
  'set',
  'rootProject',
  'name',
  'include',
  'proguardFiles',
  'getDefaultProguardFile',
]);

function highlightKotlinLine(line: string, isGradle: boolean): ReactNode {
  const trimmed = line.trimStart();
  if (trimmed.startsWith('//')) {
    return <span className="text-[#6E7681] italic">{line}</span>;
  }

  const keywords = isGradle ? GRADLE_KEYWORDS : KOTLIN_KEYWORDS;
  const tokens: ReactNode[] = [];
  const regex =
    /("(?:\\.|[^"\\])*")|(@[A-Za-z_][A-Za-z0-9_]*)|(\/\/.*$)|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_][A-Za-z0-9_]*\b)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = regex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(line.slice(lastIndex, match.index));
    }

    const [full, str, annotation, comment, num, ident] = match;
    if (comment) {
      tokens.push(
        <span key={keyIdx++} className="text-[#6E7681] italic">
          {comment}
        </span>
      );
    } else if (str) {
      tokens.push(
        <span key={keyIdx++} className="text-[#A5D6FF]">
          {str}
        </span>
      );
    } else if (annotation) {
      tokens.push(
        <span key={keyIdx++} className="text-[#D2A8FF]">
          {annotation}
        </span>
      );
    } else if (num) {
      tokens.push(
        <span key={keyIdx++} className="text-[#79C0FF]">
          {num}
        </span>
      );
    } else if (ident) {
      if (keywords.has(ident)) {
        tokens.push(
          <span key={keyIdx++} className="text-[#FF7B72]">
            {ident}
          </span>
        );
      } else if (/^[A-Z][A-Za-z0-9_]*$/.test(ident)) {
        tokens.push(
          <span key={keyIdx++} className="text-[#FFA657]">
            {ident}
          </span>
        );
      } else {
        tokens.push(full);
      }
    }

    lastIndex = match.index + full.length;
  }

  if (lastIndex < line.length) {
    tokens.push(line.slice(lastIndex));
  }

  return tokens;
}

function highlightXmlLine(line: string): ReactNode {
  const trimmed = line.trimStart();
  if (trimmed.startsWith('<!--')) {
    return <span className="text-[#6E7681] italic">{line}</span>;
  }

  const tokens: ReactNode[] = [];
  const regex =
    /(<\/?[A-Za-z0-9_.:-]+|\?>|\/?>)|([A-Za-z_:][A-Za-z0-9_.:-]*)(=)("[^"]*")/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = regex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(line.slice(lastIndex, match.index));
    }

    const [full, tag, attr, eq, val] = match;
    if (tag) {
      tokens.push(
        <span key={keyIdx++} className="text-[#7EE787]">
          {tag}
        </span>
      );
    } else if (attr) {
      tokens.push(
        <span key={keyIdx++} className="text-[#79C0FF]">
          {attr}
        </span>
      );
      tokens.push(<span key={keyIdx++} className="text-[#8B949E]">{eq}</span>);
      tokens.push(
        <span key={keyIdx++} className="text-[#A5D6FF]">
          {val}
        </span>
      );
    } else {
      tokens.push(full);
    }

    lastIndex = match.index + full.length;
  }

  if (lastIndex < line.length) {
    const tail = line.slice(lastIndex);
    tokens.push(
      <span key={keyIdx++} className="text-[#E6EDF3]">
        {tail}
      </span>
    );
  }

  return tokens;
}

function highlightYamlLine(line: string): ReactNode {
  const trimmed = line.trimStart();
  if (trimmed.startsWith('#')) {
    return <span className="text-[#6E7681] italic">{line}</span>;
  }

  const match = line.match(/^(\s*(?:-\s+)?)([A-Za-z0-9_.-]+)(\s*:)(.*)$/);
  if (match) {
    const [, indent, key, colon, value] = match;
    return (
      <>
        {indent}
        <span className="text-[#7EE787]">{key}</span>
        <span className="text-[#8B949E]">{colon}</span>
        <span className="text-[#A5D6FF]">{value}</span>
      </>
    );
  }

  if (trimmed.startsWith('- ')) {
    const idx = line.indexOf('- ');
    return (
      <>
        {line.slice(0, idx + 2)}
        <span className="text-[#A5D6FF]">{line.slice(idx + 2)}</span>
      </>
    );
  }

  return <span className="text-[#E6EDF3]">{line}</span>;
}

function highlightPropertiesLine(line: string): ReactNode {
  const trimmed = line.trimStart();
  if (trimmed.startsWith('#')) {
    return <span className="text-[#6E7681] italic">{line}</span>;
  }

  const eqIdx = line.indexOf('=');
  if (eqIdx > 0) {
    return (
      <>
        <span className="text-[#79C0FF]">{line.slice(0, eqIdx)}</span>
        <span className="text-[#8B949E]">=</span>
        <span className="text-[#A5D6FF]">{line.slice(eqIdx + 1)}</span>
      </>
    );
  }

  return line;
}

export function highlightLine(line: string, language: FileLanguage): ReactNode {
  switch (language) {
    case 'kotlin':
      return highlightKotlinLine(line, false);
    case 'gradle':
      return highlightKotlinLine(line, true);
    case 'xml':
      return highlightXmlLine(line);
    case 'yaml':
      return highlightYamlLine(line);
    case 'properties':
      return highlightPropertiesLine(line);
    default:
      return line;
  }
}

export function getLanguageLabel(language: FileLanguage): string {
  switch (language) {
    case 'kotlin':
      return 'Kotlin';
    case 'gradle':
      return 'Gradle Kotlin DSL';
    case 'xml':
      return 'XML';
    case 'yaml':
      return 'GitHub Actions YAML';
    case 'properties':
      return 'Properties';
    default:
      return 'Text';
  }
}
