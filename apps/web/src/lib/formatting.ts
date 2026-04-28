export function createMeetingTitleFromFileName(fileName: string) {
  const baseName = fileName.replace(/\.[^.]+$/, "");
  const normalized = baseName.replace(/[_-]+/g, " ").trim();

  return normalized.length > 0 ? normalized : "Untitled meeting";
}
