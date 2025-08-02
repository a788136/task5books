function wrapSvgTextWithMaxWidth(text, maxChars, maxWidthPx, fontSizePx) {
  // Разбиваем текст на строки, контролируя макс. число символов и ширину (по грубой оценке)
  const words = text.split(' ');
  const lines = [];
  let line = '';
  words.forEach(word => {
    const testLine = (line ? line + ' ' : '') + word;
    // Простая эвристика — если строка > maxChars или визуальная ширина ~ fontSize * chars > maxWidthPx
    if (
      testLine.length > maxChars ||
      (testLine.length * fontSizePx * 0.55 > maxWidthPx)
    ) {
      if (line) lines.push(line);
      line = word;
    } else {
      line = testLine;
    }
  });
  if (line) lines.push(line);
  return lines;
}

function generateSvgCover({ title, authors }) {
  const authorText = authors.join(', ');

  // Чем меньше maxTitleChars, тем больше визуальный отступ по бокам (на 200px)
  const maxTitleChars = 15;   // Чем меньше, тем больше отступы!
  const maxTitleWidth = 145;  // Максимальная ширина "контейнера" для текста title (в пикселях)
  const titleFontSize = 16;
  const authorFontSize = 14;
  const authorMaxChars = 17;
  const authorMaxWidth = 145;

  const titleLines = wrapSvgTextWithMaxWidth(title, maxTitleChars, maxTitleWidth, titleFontSize);
  const authorLines = wrapSvgTextWithMaxWidth(authorText, authorMaxChars, authorMaxWidth, authorFontSize);

  // Координаты Y и шаг для строк (чтобы был отступ и сверху, и снизу)
  const authorStartY = 40;
  const authorLineHeight = 19;
  const titleStartY = 258;
  const titleLineHeight = 22;

  let authorSvg = '';
  authorLines.forEach((line, idx) => {
    authorSvg += `<tspan x="50%" y="${authorStartY + idx * authorLineHeight}" text-anchor="middle">${line.replace(/&/g,"&amp;")}</tspan>`;
  });

  let titleSvg = '';
  titleLines.forEach((line, idx) => {
    titleSvg += `<tspan x="50%" y="${titleStartY + idx * titleLineHeight}" text-anchor="middle">${line.replace(/&/g,"&amp;")}</tspan>`;
  });

  const svg = `
    <svg width="200" height="300" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" fill="#f9f9f9"/>
      <!-- Абстрактные круги -->
      <ellipse cx="100" cy="120" rx="60" ry="60" fill="none" stroke="#bbb" stroke-width="5" opacity="0.24"/>
      <ellipse cx="135" cy="180" rx="28" ry="24" fill="none" stroke="#ccc" stroke-width="4" opacity="0.18"/>
      <ellipse cx="75" cy="210" rx="18" ry="32" fill="none" stroke="#bbb" stroke-width="3" opacity="0.17"/>
      <!-- Автор(ы) -->
      <text x="50%" font-size="${authorFontSize}" font-family="sans-serif" fill="#222">
        ${authorSvg}
      </text>
      <!-- Название -->
      <text x="50%" font-size="${titleFontSize}" font-family="sans-serif" fill="#222" font-weight="bold">
        ${titleSvg}
      </text>
    </svg>
  `;

  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}

module.exports = { generateSvgCover };
