const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const ASSETS_DIR = path.join(__dirname, "../assets/certificates");

function getCertSecret() {
  const secret = process.env.CERTIFICATE_SECRET;
  if (!secret) {
    throw new Error("CERTIFICATE_SECRET is required to sign certificates");
  }
  return secret;
}

function escapeHtml(value) {
  return String(value ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
}

const MONTHS_ES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

let cachedAssets = null;

function resolveAssetPath(filename) {
  const primaryPath = path.join(ASSETS_DIR, filename);
  if (fs.existsSync(primaryPath)) return primaryPath;
  throw new Error(`Asset not found: ${filename}`);
}

function loadSubmoduleAssets() {
  if (cachedAssets) return cachedAssets;

  const templateHtml = fs.readFileSync(resolveAssetPath("template.html"), "utf8");
  const fontVibes = fs.readFileSync(resolveAssetPath("GreatVibes-Regular.ttf"));
  const fontCrimson = fs.readFileSync(resolveAssetPath("CrimsonText-Regular.ttf"));

  cachedAssets = {
    templateHtml,
    fontVibesBase64: `data:font/truetype;charset=utf-8;base64,${fontVibes.toString("base64")}`,
    fontCrimsonBase64: `data:font/truetype;charset=utf-8;base64,${fontCrimson.toString("base64")}`,
  };
  return cachedAssets;
}

/**
 * Genera un token HMAC-SHA256 único, firmado y seguro por usuario y tipo de documento.
 * Formato URL-safe: `st_[id]_[certType]_[hmac32]`
 */
function createCertificateHashToken(id, certType = "acceptance") {
  const safeId = String(id || "demo").trim();
  const safeType = String(certType || "acceptance").trim();
  const payload = `${safeId}:${safeType}:${getCertSecret()}`;
  const hmac = crypto.createHmac("sha256", getCertSecret()).update(payload).digest("hex").slice(0, 32);
  return `st_${safeId}_${safeType}_${hmac}`;
}

/**
 * Valida criptográficamente el token y extrae el id del estudiante y el tipo de constancia.
 */
function verifyCertificateHashToken(token) {
  if (!token || typeof token !== "string" || !token.startsWith("st_")) {
    return null;
  }
  const parts = token.split("_");
  if (parts.length < 4) return null;
  const id = parts[1];
  const certType = parts[2];
  const providedHmac = parts.slice(3).join("_");

  const expectedHmac = crypto
    .createHmac("sha256", getCertSecret())
    .update(`${id}:${certType}:${getCertSecret()}`)
    .digest("hex")
    .slice(0, 32);

  const provided = Buffer.from(providedHmac);
  const expected = Buffer.from(expectedHmac);

  if (provided.length === expected.length && crypto.timingSafeEqual(provided, expected)) {
    return { id, certType, valid: true };
  }
  return null;
}

function formatDateParts(dateInput) {
  const d = dateInput ? new Date(dateInput) : new Date();
  const validDate = Number.isNaN(d.getTime()) ? new Date() : d;
  return {
    dia: String(validDate.getDate()),
    mes: MONTHS_ES[validDate.getMonth()],
    anio: String(validDate.getFullYear()),
  };
}

function injectPrintToolbar(html, docTitle, folio = "", token = "") {
  const tokenShort = token ? token.slice(-16).toUpperCase() : "OFICIAL";
  const folioDisplay = folio || "SS-Huellas-OFICIAL";

  const toolbarHtml = `
    <!-- html2pdf.js bundle para renderizado e instantánea en archivo .pdf nativo -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"></script>
    <style>
      /* Forzar preservación estricta de fondos y colores en todos los motores de renderizado y navegadores */
      *, *::before, *::after {
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
        color-adjust: exact !important;
      }

      .certificate-canvas {
        width: 1122px;
        height: 793px;
        background-color: #F4F3EC !important;
        font-family: 'Crimson Text', serif;
        position: relative;
        overflow: hidden;
        color: #1D3D69;
        box-sizing: border-box;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }

      @media screen {
        html {
          background: #0b1329;
          margin: 0;
          padding: 0;
          min-height: 100vh;
        }
        body {
          width: 100% !important;
          height: auto !important;
          min-height: 100vh !important;
          background: transparent !important;
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 84px 24px 60px !important;
          margin: 0 !important;
          overflow-x: auto !important;
          box-sizing: border-box !important;
        }
        .certificate-canvas {
          box-shadow: 0 16px 48px rgba(0, 0, 0, 0.55);
          border-radius: 4px;
          flex-shrink: 0;
        }
        .huellas-top-bar {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          height: 54px;
          background: rgba(11, 19, 41, 0.94);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 28px;
          z-index: 9999;
          box-sizing: border-box;
        }
        .huellas-title {
          color: #f1f5f9;
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 13.5px;
          letter-spacing: 0.2px;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .huellas-title strong {
          font-weight: 700;
          color: #ffffff;
        }
        .huellas-actions {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .huellas-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          border-radius: 6px;
          padding: 7px 15px;
          font-weight: 600;
          font-size: 12.5px;
          cursor: pointer;
          transition: all 0.15s ease;
          font-family: system-ui, -apple-system, sans-serif;
          line-height: 1;
        }
        .huellas-btn-download {
          background: #7cb042;
          color: #ffffff;
          border: 1px solid #7cb042;
        }
        .huellas-btn-download:hover {
          background: #6c9c34;
          border-color: #6c9c34;
        }
        .huellas-btn-print {
          background: rgba(255, 255, 255, 0.08);
          color: #e2e8f0;
          border: 1px solid rgba(255, 255, 255, 0.18);
        }
        .huellas-btn-print:hover {
          background: rgba(255, 255, 255, 0.16);
          color: #ffffff;
        }
      }

      @media print {
        @page {
          size: A4 landscape;
          margin: 0;
        }
        html, body {
          width: 1122px !important;
          height: 793px !important;
          margin: 0 !important;
          padding: 0 !important;
          background-color: #F4F3EC !important;
          box-shadow: none !important;
          overflow: hidden !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
          color-adjust: exact !important;
        }
        .certificate-canvas {
          width: 1122px !important;
          height: 793px !important;
          box-shadow: none !important;
          border-radius: 0 !important;
          margin: 0 !important;
          padding: 0 !important;
          background-color: #F4F3EC !important;
        }
        .corner-tl, .corner-br {
          display: block !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        .watermarks, .wm-img {
          display: block !important;
          opacity: 0.18 !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        .huellas-top-bar {
          display: none !important;
        }
      }

      /* Sello Digital de Verificación Oficial Criptográfica */
      .crypto-verification-seal {
        position: absolute;
        bottom: 12px;
        left: 50%;
        transform: translateX(-50%);
        font-family: system-ui, -apple-system, sans-serif;
        font-size: 8pt;
        letter-spacing: 0.5px;
        color: rgba(29, 61, 105, 0.65);
        text-align: center;
        z-index: 15;
        white-space: nowrap;
      }
    </style>

    <header class="huellas-top-bar">
      <div class="huellas-title">
        <span>🐾 <strong>Huellas Ciudad Ejemplo</strong> · ${docTitle}</span>
      </div>

      <div class="huellas-actions">
        <button type="button" class="huellas-btn huellas-btn-download" id="btnDirectDownload" onclick="downloadCertificatePdf()">
          📥 Descargar PDF
        </button>

        <button type="button" class="huellas-btn huellas-btn-print" onclick="window.print()">
          🖨️ Imprimir
        </button>
      </div>
    </header>

    <script>
      function downloadCertificatePdf() {
        const btn = document.getElementById('btnDirectDownload');
        const origText = btn.innerHTML;
        btn.innerHTML = '⏳ Generando PDF...';
        btn.disabled = true;

        const element = document.getElementById('certificateRoot');
        const opt = {
          margin: 0,
          filename: '${docTitle.replace(/[^a-zA-Z0-9_\u00C0-\u017F]/g, "_")}_Huellas.pdf',
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: {
            scale: 2,
            useCORS: true,
            logging: false,
            backgroundColor: '#F4F3EC',
            scrollX: 0,
            scrollY: 0
          },
          jsPDF: { unit: 'px', format: [1122, 793], orientation: 'landscape', hotfixes: ['px_scaling'] }
        };

        html2pdf().set(opt).from(element).save().then(() => {
          btn.innerHTML = '✓ ¡Descargado!';
          setTimeout(() => {
            btn.innerHTML = origText;
            btn.disabled = false;
          }, 2500);
        }).catch((err) => {
          console.error("html2pdf fallback to print:", err);
          window.print();
          btn.innerHTML = origText;
          btn.disabled = false;
        });
      }
    </script>
  `;

  const sealHtml = `
    <div class="crypto-verification-seal">
      Folio Único: <strong>${folioDisplay}</strong> · Sello Criptográfico HMAC-SHA256: <code>${tokenShort}</code> · Validación Oficial Huellas
    </div>
  `;

  let wrappedHtml = html.replace(
    '<body>',
    `<body>\n${toolbarHtml}\n<div id="certificateRoot" class="certificate-canvas">`
  );

  wrappedHtml = wrappedHtml.replace(
    '  <!-- Script para auto-escalar',
    `    ${sealHtml}\n  </div>\n\n  <!-- Script para auto-escalar`
  );

  return wrappedHtml;
}

/**
 * Genera el HTML autocontenido de la Carta / Constancia de Aceptación con fondos y gráficos garantizados.
 */
function renderAcceptanceCertificateHtml({
  nombre = "Voluntario Huellas",
  rol = "SS",
  fecha = new Date(),
  lugar = "Ciudad Ejemplo",
  folio = "",
  token = "",
}) {
  const assets = loadSubmoduleAssets();
  const { dia, mes, anio } = formatDateParts(fecha);

  let html = assets.templateHtml
    .replace("url('GreatVibes-Regular.ttf')", `url('${assets.fontVibesBase64}')`)
    .replace("url('CrimsonText-Regular.ttf')", `url('${assets.fontCrimsonBase64}')`);

  // Cambiar título y subtítulo para el contexto de Aceptación
  html = html.replace(
    '<h1 class="title">CONSTANCIA</h1>',
    '<h1 class="title" style="font-size: 40pt; letter-spacing: 8px;">ACEPTACIÓN</h1>',
  );
  html = html.replace(
    '<div class="subtitle">DE RECONOCIMIENTO A:</div>',
    '<div class="subtitle">FELICITACIÓN Y BIENVENIDA OFICIAL A:</div>',
  );

  // Texto adaptado al contexto de bienvenida y aceptación oficial
  const acceptanceText =
    rol === "VG"
      ? `¡Felicidades! Por haber completado satisfactoriamente su proceso de registro e inducción<br>y haber sido <strong>aceptado(a) oficialmente</strong> como Voluntario(a) General de Bienestar Animal en Huellas.`
      : `¡Felicidades! Por haber acreditado su proceso de registro e inducción de Bienestar Animal y haber sido <strong>aceptado(a) oficialmente</strong> en el Servicio Social (480 h) de Huellas.`;

  html = html.replace(
    /Por su participación, colaboración, apoyo, haber tomado la plática de Bienestar Animal<br>\s*con Huellas, y concluir su Servicio Social\./,
    acceptanceText,
  );

  html = html
    .replace("{{NOMBRE}}", () => escapeHtml(nombre))
    .replace("{{DIA}}", dia)
    .replace("{{MES}}", mes)
    .replace("{{ANIO}}", anio)
    .replace("{{LUGAR}}", lugar);

  return injectPrintToolbar(html, "Carta de Aceptación y Felicitación", folio, token);
}

/**
 * Genera el HTML autocontenido del Certificado de Finalización (480 horas) con fondos y gráficos garantizados.
 */
function renderCompletionCertificateHtml({
  nombre = "Estudiante Huellas",
  fecha = new Date(),
  lugar = "Ciudad Ejemplo",
  folio = "",
  token = "",
}) {
  const assets = loadSubmoduleAssets();
  const { dia, mes, anio } = formatDateParts(fecha);

  let html = assets.templateHtml
    .replace("url('GreatVibes-Regular.ttf')", `url('${assets.fontVibesBase64}')`)
    .replace("url('CrimsonText-Regular.ttf')", `url('${assets.fontCrimsonBase64}')`);

  html = html
    .replace("{{NOMBRE}}", () => escapeHtml(nombre))
    .replace("{{DIA}}", dia)
    .replace("{{MES}}", mes)
    .replace("{{ANIO}}", anio)
    .replace("{{LUGAR}}", lugar);

  return injectPrintToolbar(html, "Certificado de Finalización de Servicio Social", folio, token);
}

module.exports = {
  createCertificateHashToken,
  verifyCertificateHashToken,
  renderAcceptanceCertificateHtml,
  renderCompletionCertificateHtml,
};
