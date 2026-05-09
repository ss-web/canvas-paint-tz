/**
 * Генерирует уникальный отпечаток браузера на основе различных характеристик
 */
export function generateBrowserFingerprint(): string {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  
  // Собираем информацию о браузере
  const browserInfo = {
    userAgent: navigator.userAgent,
    language: navigator.language,
    platform: navigator.platform,
    screenResolution: `${screen.width}x${screen.height}`,
    colorDepth: screen.colorDepth,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    languages: navigator.languages.join(','),
    cookieEnabled: navigator.cookieEnabled,
    doNotTrack: navigator.doNotTrack,
    hardwareConcurrency: navigator.hardwareConcurrency,
    maxTouchPoints: navigator.maxTouchPoints,
    vendor: navigator.vendor,
    vendorSub: navigator.vendorSub,
    productSub: navigator.productSub,
    appName: navigator.appName,
    appVersion: navigator.appVersion,
    appCodeName: navigator.appCodeName,
    // Canvas fingerprint
    canvasFingerprint: getCanvasFingerprint(ctx),
    // WebGL fingerprint
    webglFingerprint: getWebGLFingerprint(),
  };

  // Создаем строку из всех характеристик
  const fingerprintString = JSON.stringify(browserInfo, Object.keys(browserInfo).sort());
  
  // Генерируем хеш используя синхронное хеширование
  return hashStringSync(fingerprintString).substring(0, 16);
}

/**
 * Генерирует отпечаток Canvas
 */
function getCanvasFingerprint(ctx: CanvasRenderingContext2D | null): string {
  if (!ctx) return 'no-canvas';
  
  try {
    // Рисуем текст
    ctx.textBaseline = 'top';
    ctx.font = '14px Arial';
    ctx.fillStyle = '#f60';
    ctx.fillRect(125, 1, 62, 20);
    ctx.fillStyle = '#069';
    ctx.fillText('Canvas fingerprint', 2, 15);
    ctx.fillStyle = 'rgba(102, 204, 0, 0.7)';
    ctx.fillText('Canvas fingerprint', 4, 17);
    
    // Возвращаем base64 изображения
    return ctx.canvas.toDataURL();
  } catch (e) {
    return 'canvas-error';
  }
}

/**
 * Генерирует отпечаток WebGL
 */
function getWebGLFingerprint(): string {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    
    if (!gl) return 'no-webgl';
    
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    if (!debugInfo) return 'no-debug-info';
    
    return JSON.stringify({
      vendor: gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL),
      renderer: gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL),
      version: gl.getParameter(gl.VERSION),
      shadingLanguageVersion: gl.getParameter(gl.SHADING_LANGUAGE_VERSION),
    });
  } catch (e) {
    return 'webgl-error';
  }
}

/**
 * Хеширует строку используя Web Crypto API
 */
async function hashString(str: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(str);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Синхронная версия хеширования для простоты использования
 */
function hashStringSync(str: string): string {
  let hash = 0;
  if (str.length === 0) return hash.toString();
  
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  
  return Math.abs(hash).toString(16);
}

/**
 * Генерирует уникальный ID пользователя на основе IP + браузерной информации
 */
export function generateUserFingerprint(ipAddress: string): string {
  const browserFingerprint = generateBrowserFingerprint();
  const combined = `${ipAddress}-${browserFingerprint}`;
  
  // Создаем финальный хеш
  return hashStringSync(combined).substring(0, 16);
}
