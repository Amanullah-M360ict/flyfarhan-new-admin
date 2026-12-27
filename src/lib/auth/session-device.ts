export function deviceDetails(agent: string) {
  const browser = /Edg(?:A|iOS)?\//.test(agent)
    ? 'Microsoft Edge'
    : /OPR\//.test(agent)
      ? 'Opera'
      : /Firefox\/|FxiOS\//.test(agent)
        ? 'Firefox'
        : /Chrome\/|CriOS\//.test(agent)
          ? 'Google Chrome'
          : /Safari\//.test(agent)
            ? 'Safari'
            : 'Unknown browser';
  const os = /iPhone|iPad/.test(agent)
    ? 'iOS'
    : /Android/.test(agent)
      ? 'Android'
      : /Windows/.test(agent)
        ? 'Windows'
        : /Macintosh|Mac OS/.test(agent)
          ? 'macOS'
          : /Linux/.test(agent)
            ? 'Linux'
            : 'Unknown device';
  return { browser, os, mobile: /Android|iPhone|iPad|Mobile/.test(agent) };
}
