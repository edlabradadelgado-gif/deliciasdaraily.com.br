# Delícias da Raily — web oficial

Sitio web de **Delícias da Raily**, pudim artesanal casero en Ponte do Imaruim, Palhoça (SC), Brasil.

- **Producción:** https://deliciasdaraily.com.br
- **Repositorio:** https://github.com/edlabradadelgado-gif/deliciasdaraily.com.br (rama `main`, público)
- **Despliegue:** GitHub Pages + proxy/SSL de Cloudflare. El Worker de alertas se despliega aparte (ver `worker/`).
- **Idioma del sitio:** portugués de Brasil (`pt-BR`). La dueña/clienta habla español.

> Nota para asistentes de IA (ChatGPT y otros): este README resume el proyecto para
> que puedas leer, revisar o proponer cambios sin romper el negocio. Antes de cambiar
> precios, ofertas, plazos, datos de contacto o textos legales, confirma con el usuario.

## Datos del negocio

- **Marca:** Delícias da Raily — pudim artesanal. En la web se usa siempre **“pudim”** (en portugués), no “flan”.
- **WhatsApp (pedidos, sugerencias y dudas):** (48) 92004-5330 → https://wa.me/5548920045330
- **Entrega:** gratis en Ponte do Imaruim; para otros barrios se consulta disponibilidad por WhatsApp (no prometer entrega gratis fuera de Ponte do Imaruim).
- **Pago:** Pix (la clave se coordina por WhatsApp; no hay pago online en el sitio).
- **Horario:** todos los días, de 09:00 a 19:00.
- **Dirección:** Alameda dos Ipês, Ponte do Imaruim, Palhoça – SC, CEP 88130-742.
- **Preparación:** bajo encomenda, en pequeñas fornadas.

## Precios normales (vigentes)

| Cantidad | Total | Por unidad |
|---|---|---|
| 1 pudim | R$ 12 | R$ 12,00 |
| 2 pudins | R$ 20 | R$ 10,00 |
| 3 pudins | R$ 29 | R$ 9,67 |
| 4 pudins | R$ 38 | R$ 9,50 |
| 5 pudins | R$ 46 | R$ 9,20 |
| 6 pudins | R$ 54 | R$ 9,00 |
| Más de 6 | “Sob consulta” / por WhatsApp | — |

El total que muestra el sitio es el precio final, sin tasas extra.

## Oferta de Navidad (ya expirada)

Se añadió una oferta limitada de Navidad: **pudim a R$ 8,40 la unidad**, válida solo hasta el **22/12/2026 a las 23:59:59 (hora de Brasil, UTC-3)**.

- Está implementada en `assets/app.js` con `NORMAL`, `PROMO`, `PROMO_END = Date.parse('2026-12-23T02:59:59Z')`, `promoOn()` y `applyPromoUI()`.
- Mientras está activa, el `<body>` lleva la clase `promo-on`, se muestra la barra navideña y la tarjeta dorada del hero, los combos usan los precios `PROMO` y el pedido/WhatsApp incluyen la oferta.
- Al pasar la fecha, el JS quita `promo-on`, oculta la barra/FAQ promocionales y restaura automáticamente los precios normales; un `setTimeout` la desactiva sola si la página queda abierta.
- **Hoy la oferta ya venció:** con JavaScript activo la web muestra los precios normales. El HTML estático quedó escrito en estado promocional como fallback sin JS; si se quiere limpiar por completo el código navideño, revisar `index.html`, el bloque “Oferta de Natal” en `assets/styles.css` y las constantes/funciones de promo en `assets/app.js`.
- No confundir la oferta vencida con precios vigentes: si el usuario pide una promo nueva, lo correcto es actualizar fechas y precios de forma explícita.

## Estructura de archivos

| Archivo | Qué es |
|---|---|
| `index.html` | Página principal (hero, oferta, combos, configurador de pedido, receta, galería, videos, sección institucional, opiniones/formulario, FAQ, footer, lightbox, barra fija y JSON-LD schema.org). |
| `assets/styles.css` | Todo el CSS: identidad “Rosa artesanal”, componentes, responsive, movimiento y bloque de la oferta de Navidad. |
| `assets/app.js` | Lógica del pedido (cantidad, precios, total, ahorro, mensaje de WhatsApp), formulario de sugerencia, compartir, consentimiento, barra fija, progreso de lectura, alertas y estado de la promo. |
| `assets/fotos.js` + `assets/fotos/fotos.json` | Galería y lightbox: las fotos se administran desde el manifiesto `fotos.json`. |
| `assets/fotos/` | Fotos reales del producto y la cocina (hero, vitrine, processo, entrega, calda, posters de video). |
| `assets/videos/` | Videos reales de la cocina: `fornada-1.mp4`, `fornada-4.mp4`, `fornada-5.mp4` (MP4 silenciosos, faststart). |
| `alarma-m4k7x9q2w5n8.html` | Página de alarma (v4) que escucha ntfy por SSE y suena campanas (ding-dong). |
| `privacidade.html` | Política de privacidad. |
| `worker/raily-alerta.js` | Código fuente del Cloudflare Worker que publica avisos en ntfy (`POST /api/alerta`). |
| `worker/README.md` | Explicación y despliegue del Worker. |
| `sitemap.xml`, `robots.txt`, `llms.txt` | SEO y resumen para rastreadores/LLMs. |
| `CNAME` | Dominio personalizado de GitHub Pages: `deliciasdaraily.com.br`. |
| `pudim.webp`, `assets/logo.webp` | Imágenes de marca/icono. |

## Cómo funciona la página principal

1. **Hero:** titular “Um é bom. Dois é irresistível!”, foto real `assets/fotos/hero.jpg` (3:4) y tarjeta de oferta. En escritorio el H1 usa `clamp(2.25rem, 4.6vw, 3.3rem)` y `white-space: nowrap` en la segunda línea para que no se corte contra la foto.
2. **Combos (`#combos`):** 6 botones `.menu-tile` con `data-choose="1..6"`. Al pulsar uno se ajusta `q`, se marca el botón y se hace scroll al pedido.
3. **Pedido (`#pedido`):** configurador en dos pasos:
   - Paso 1: cantidad con `−` / `+`, total, precio por unidad, ahorro y upsell. Arriba de 6 unidades pasa a “Sob consulta”.
   - Paso 2: nombre, check “Vou combinar a entrega pelo WhatsApp”, dirección o enlace de ubicación (o GPS), observaciones y botón que abre `wa.me/5548920045330` con el mensaje armado.
   - El pedido no se envía a un servidor: se manda por WhatsApp. El total se calcula en `assets/app.js` con `prices` y `money()` (formato `pt-BR`, BRL).
4. **Alerta:** al enviar el pedido, al pulsar cualquier enlace `wa.me`, al enviar una sugerencia y al probar la alarma se hace `fetch('/api/alerta', {method:'POST', ...})` para avisar al portátil.
5. **Galería (`#galeria`):** se llena desde `assets/fotos/fotos.json`; el lightbox tiene navegación y cierre.
6. **Videos (`#video`):** 3 videos reales dentro de `.video-grid` (1 columna en móvil, 2 en tablet con el último a ancho completo, 3 en escritorio ≥1000px). Importante: los `<video>` deben quedar dentro de `.video-grid` para que no desborden la pantalla.
7. **Sugerencias (`#opinioes`):** formulario que arma un mensaje para WhatsApp; solo se publican testimonios reales con autorización explícita.
8. **FAQ, footer y barra fija:** la barra inferior muestra cantidad y total y lleva al pedido.
9. **Privacidad/estadísticas:** Cloudflare Web Analytics (sin cookies) y consentimiento opcional para GA4 (`GA_ID` vacío en `assets/app.js`).
10. **SEO:** `<title>`, meta description, Open Graph/Twitter, JSON-LD (`LocalBusiness`, `FAQPage`, ofertas, horario, Pix, CEP) y `sitemap.xml`. El precio de referencia del JSON-LD es el normal (no la promo).

## Alertas y alarma (arquitectura)

```
Sitio → POST https://deliciasdaraily.com.br/api/alerta
      → Cloudflare Worker raily-alerta (worker/raily-alerta.js)
      → ntfy.sh topic raily-pedidos-zu9y8ip659789fsaifk7
      → alarma-m4k7x9q2w5n8.html (EventSource SSE) suena campanas
```

- La página de alarma es `https://deliciasdaraily.com.br/alarma-m4k7x9q2w5n8.html` (v4). El acceso directo del portátil (`Alarma-Pedidos.html` en el Escritorio) redirige a esa URL.
- El topic de ntfy **no es secreto**: está en la página de alarma pública. Si hay spam, hay que cambiarlo a la vez en `worker/raily-alerta.js` y en `alarma-m4k7x9q2w5n8.html`.
- La alarma debe funcionar sola en el portátil, sin depender de WhatsApp Desktop. El sonido son solo campanas (ding-dong), sin sirena ni arpegio.
- El Worker acepta `{q, total}` (pedido) o `{label}` (clic de WhatsApp, sugerencia, prueba) y publica en ntfy con prioridad 5. Reintenta hasta 3 veces.
- El Worker no vive en GitHub Pages: se despliega en Cloudflare (ver `worker/README.md`).

## Reglas de contenido y diseño

- **Solo fotos y videos reales.** No usar imágenes de stock ni generadas por IA.
- **Testimonios solo con autorización real.** No inventar opiniones ni clientes.
- **Idioma:** todo texto visible del sitio en portugués de Brasil; no mezclar español en la UI.
- **Precios:** confirmar siempre antes de cambiarlos. No prometer entregas gratis fuera de Ponte do Imaruim.
- **Paleta “Rosa artesanal”:** blush `#fff5f8`, vino `#9d2b52`, ameixa `#3d1027`, acento `#b8446b`, dorado festivo `#ffd9a0` solo en la promo de Navidad.
- **Accesibilidad y móvil:** el sitio debe verse bien de 320 px a 1440 px sin scroll horizontal; respetar `prefers-reduced-motion`; mantener foco visible y botones ≥44 px.
- **Caché:** al modificar `assets/styles.css` o `assets/app.js`, actualizar el parámetro `?v=YYYYMMDDx` en `index.html` y `privacidade.html` (y en cualquier otro HTML que los cargue).

## Cómo probar y desplegar

- **En local:** servir la carpeta con un servidor estático (por ejemplo `python -m http.server 8765`) y abrir `http://127.0.0.1:8765/`. No hace falta build; es HTML/CSS/JS estático.
- **Pruebas útiles:** anchos de 320, 360, 390, 412, 760, 1024, 1280 y 1440 px; probar cantidad 1, 2, 6 y 7; comprobar que no hay `scrollWidth > clientWidth`; revisar el mensaje de WhatsApp antes de enviar.
- **Despliegue del sitio:** `git add -A && git commit -m "..." && git push origin main`. GitHub Pages publica en https://deliciasdaraily.com.br (tarda ~1 minuto); Cloudflare sirve el dominio con proxy activo.
- **Despliegue del Worker:** aparte, en Cloudflare (ver `worker/README.md`).

## Estado conocido

- Google Business Profile creado pero pendiente de verificación (tarea del usuario).
- Google Search Console no conectado todavía.
- La oferta de Navidad ya expiró el 22/12/2026; el sitio con JS muestra precios normales y la limpieza total del código navideño queda opcional.
- El `llms.txt` y el JSON-LD listan los precios normales; si cambian los precios de forma permanente, actualizarlos también.
