import html2canvas from "html2canvas";
import { HafezGhazal } from "../../types";

export async function downloadGhazalAsImage(
  ghazal: HafezGhazal,
  username?: string,
) {
  const container = document.createElement("div");
  container.style.position = "fixed";
  container.style.left = "-9999px";
  container.style.top = "0";
  container.style.width = "800px";
  container.style.padding = "40px";
  container.style.background = "#fdf6ec";
  container.style.fontFamily = "Vazirmatn, Tahoma, sans-serif";
  container.style.direction = "rtl";
  container.style.color = "#2b1a1a";
  container.style.borderRadius = "20px";

  if (username) {
    const badge = document.createElement("div");
    badge.textContent = `فال ${username}`;
    badge.style.textAlign = "center";
    badge.style.fontSize = "16px";
    badge.style.fontWeight = "600";
    badge.style.background = "#f4b6c2";
    badge.style.color = "#2b1a1a";
    badge.style.padding = "6px 16px";
    badge.style.borderRadius = "999px";
    badge.style.display = "inline-block";
    badge.style.margin = "0 auto 16px";
    const wrap = document.createElement("div");
    wrap.style.textAlign = "center";
    wrap.appendChild(badge);
    container.appendChild(wrap);
  }

  const title = document.createElement("h2");
  title.textContent = ghazal.title;
  title.style.textAlign = "center";
  title.style.fontSize = "28px";
  title.style.fontWeight = "800";
  title.style.marginBottom = "24px";
  title.style.color = "#c0392b";
  container.appendChild(title);

  const verses = document.createElement("div");
  verses.style.textAlign = "center";
  verses.style.fontSize = "20px";
  verses.style.lineHeight = "2.2";
  verses.style.marginBottom = "24px";
  ghazal.verses.forEach((v) => {
    const p = document.createElement("p");
    p.textContent = v;
    p.style.marginBottom = "8px";
    verses.appendChild(p);
  });
  container.appendChild(verses);

  const interp = document.createElement("div");
  interp.style.fontSize = "16px";
  interp.style.lineHeight = "1.9";
  interp.style.borderTop = "1px solid #d4a017";
  interp.style.paddingTop = "16px";
  interp.style.whiteSpace = "pre-line";
  const interpTitle = document.createElement("strong");
  interpTitle.textContent = "تفسیر:";
  interpTitle.style.display = "block";
  interpTitle.style.marginBottom = "8px";
  interp.appendChild(interpTitle);
  interp.appendChild(document.createTextNode(ghazal.interpretation));
  container.appendChild(interp);

  const footer = document.createElement("p");
  footer.textContent = "یلدا پارتی — مهدی دمرچی";
  footer.style.textAlign = "center";
  footer.style.marginTop = "24px";
  footer.style.fontSize = "12px";
  footer.style.color = "#999";
  container.appendChild(footer);

  document.body.appendChild(container);

  try {
    const canvas = await html2canvas(container, {
      backgroundColor: "#fdf6ec",
      scale: 2,
    });
    const link = document.createElement("a");
    link.download = `hafez-${ghazal.id}${username ? `-${username}` : ""}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  } finally {
    document.body.removeChild(container);
  }
}
