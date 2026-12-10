import fs from 'node:fs';
import path from 'node:path';
import stylesData from '../content/pages/styles.json';
import {
  renderMarkedHtml,
  renderMarkedLinesHtml,
  type StyleOverridesMap,
} from './styles-runtime';

const staticStyles = stylesData as StyleOverridesMap;

function getActiveStyles(): StyleOverridesMap {
  if (!import.meta.env.DEV) {
    return staticStyles;
  }
  try {
    const devStylesPath = path.resolve(process.cwd(), 'src/content/pages/styles.json');
    return JSON.parse(fs.readFileSync(devStylesPath, 'utf8')) as StyleOverridesMap;
  } catch {
    return staticStyles;
  }
}

/**
 * Helper dev-only per agganciare gli attributi dell'editor visuale inline.
 * In build di produzione (`import.meta.env.DEV === false`) non emette mai
 * `data-edit-*`, ed emette `data-sb` solo se `styleId` ha un override attivo in styles.json.
 */
export function editText(
  file: string,
  field: string,
  mode: 'text' | 'lines' | 'markdown' = 'text',
  styleId?: string,
  boxStyleId?: string
): Record<string, string> {
  if (!import.meta.env.DEV) {
    if (styleId && getActiveStyles()[styleId]) {
      return { 'data-sb': styleId };
    }
    return {};
  }

  const attrs: Record<string, string> = {
    'data-edit-file': file,
    'data-edit-field': field,
    'data-edit-mode': mode,
  };
  if (styleId) attrs['data-sb'] = styleId;
  if (boxStyleId) attrs['data-sb-box'] = boxStyleId;
  return attrs;
}

export function styleBox(styleId: string): Record<string, string> {
  if (!import.meta.env.DEV) {
    if (getActiveStyles()[styleId]) {
      return { 'data-sb': styleId };
    }
    return {};
  }
  return { 'data-sb': styleId };
}

export function renderTextHtml(text: string, styleId: string): string {
  return renderMarkedHtml(text, getActiveStyles()[styleId]?.marks);
}

export function renderLinesHtml(lines: string[], styleId: string): string {
  return renderMarkedLinesHtml(lines, getActiveStyles()[styleId]?.marks);
}

export function editMedia(
  file: string,
  field: string,
  mediaType: 'image' | 'video-poster' = 'image'
): Record<string, string> {
  if (!import.meta.env.DEV) return {};
  return {
    'data-edit-media-file': file,
    'data-edit-media-field': field,
    'data-edit-media-type': mediaType,
  };
}
