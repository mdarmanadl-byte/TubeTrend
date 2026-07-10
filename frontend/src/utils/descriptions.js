function cleanPoint(text) {
  return text
    .replace(/\[[^\]]*\]/g, "")
    .replace(/\s+/g, " ")
    .replace(/\.+$/g, "")
    .trim();
}

export function buildDescriptionPoints(description) {
  const chunks = description
    .split(/[\n.!?]+/)
    .map(cleanPoint)
    .filter(Boolean)
    .filter((chunk) => chunk.length > 18);

  const uniqueChunks = [];
  for (const chunk of chunks) {
    const normalized = chunk.toLowerCase();
    if (!uniqueChunks.some((item) => item.toLowerCase() === normalized)) {
      uniqueChunks.push(chunk);
    }
  }

  if (uniqueChunks.length > 0) {
    return uniqueChunks.slice(0, 3);
  }

  const fallback = cleanPoint(description);
  if (!fallback) {
    return ["Quick overview unavailable"];
  }

  if (fallback.length <= 110) {
    return [fallback];
  }

  return [
    `${fallback.slice(0, 107).trim()}...`,
  ];
}

