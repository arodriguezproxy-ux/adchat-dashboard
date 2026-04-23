# 🚀 Guía de Deploy — AdChat Dashboard en Cloudflare

## ¿Qué vas a tener al final?
- **Panel admin** en: `https://tu-sitio.pages.dev/admin.html`
- **Dashboard de cliente** en: `https://tu-sitio.pages.dev/c/ID-UNICO`
- Cada campaña tiene su propio link, no se necesita contraseña para el cliente

---

## PASO 1 — Crear cuenta en Cloudflare (si no tienes)

1. Ve a https://cloudflare.com y crea una cuenta gratis
2. No necesitas un dominio propio (Cloudflare te da uno gratis `.pages.dev`)

---

## PASO 2 — Instalar Node.js y Wrangler (herramienta de Cloudflare)

1. Descarga e instala Node.js desde https://nodejs.org (versión LTS)
2. Abre una terminal (CMD en Windows, Terminal en Mac/Linux)
3. Instala Wrangler:
   ```
   npm install -g wrangler
   ```
4. Inicia sesión en Cloudflare:
   ```
   wrangler login
   ```
   - Se abrirá una ventana del navegador, autoriza el acceso

---

## PASO 3 — Crear el KV Storage (base de datos)

En la terminal, ejecuta:
```
wrangler kv namespace create CAMPAIGNS_KV
```

Verás algo así:
```
✅ Success!
Add the following to your wrangler.toml:
[[kv_namespaces]]
binding = "CAMPAIGNS_KV"
id = "abc123def456..."
```

**Copia ese ID** y pégalo en `wrangler.toml`, reemplazando `YOUR_KV_NAMESPACE_ID`:
```toml
[[kv_namespaces]]
binding = "CAMPAIGNS_KV"
id = "abc123def456..."   ← aquí va tu ID real
```

---

## PASO 4 — Configurar tu contraseña de administrador

La contraseña por defecto es `adchat2024`. Para cambiarla:

### Opción A — Via Wrangler (recomendado):
```
wrangler pages secret put ADMIN_PASSWORD
```
Te pedirá que escribas tu nueva contraseña.

### Opción B — Desde el dashboard de Cloudflare:
1. Ve a cloudflare.com → Pages → tu proyecto
2. Settings → Environment Variables
3. Agrega: `ADMIN_PASSWORD` = `tu_contraseña_aquí`

---

## PASO 5 — Subir el proyecto a Cloudflare Pages

Desde la carpeta del proyecto:
```
wrangler pages deploy public --project-name adchat-dashboard
```

La primera vez te preguntará el nombre del proyecto. Escribe: `adchat-dashboard`

Al terminar verás:
```
✅ Deployment complete!
URL: https://adchat-dashboard.pages.dev
```

---

## PASO 6 — Conectar el KV al proyecto

Después del primer deploy:
1. Ve a cloudflare.com → Workers & Pages → adchat-dashboard
2. Settings → Functions → KV namespace bindings
3. Haz clic en "Add binding"
   - Variable name: `CAMPAIGNS_KV`
   - KV namespace: selecciona el que creaste
4. Guarda y **re-deploy**:
   ```
   wrangler pages deploy public --project-name adchat-dashboard
   ```

---

## PASO 7 — ¡Listo! Usando el sistema

### Como Administrador:
1. Abre: `https://adchat-dashboard.pages.dev/admin.html`
2. Ingresa tu contraseña
3. Haz clic en **"+ Nueva Campaña"**
4. Llena los datos (o sube un Excel)
5. Guarda → el sistema genera un link único
6. Copia el link y envíaselo a tu cliente

### Como Cliente:
- El cliente abre su link: `https://adchat-dashboard.pages.dev/c/abc123`
- Ve el dashboard completo sin necesidad de contraseña
- El dashboard se actualiza automáticamente cada vez que tú edites los datos

---

## PASO 8 — Usar tu propio dominio (opcional)

Si tienes un dominio (ej. reportes.tuagencia.com):
1. Cloudflare → Pages → adchat-dashboard → Custom domains
2. Agrega tu dominio
3. Sigue las instrucciones para configurar DNS

---

## Actualizar el proyecto (cuando hagas cambios)

Cada vez que modifiques los archivos, ejecuta:
```
wrangler pages deploy public --project-name adchat-dashboard
```

---

## Precios / Costos

- **Cloudflare Pages**: GRATIS (500 deploys/mes, ilimitadas vistas)
- **KV Storage**: GRATIS hasta 100,000 lecturas/día y 1,000 escrituras/día
- Para la mayoría de agencias esto es **completamente gratuito** 🎉

---

## Estructura de archivos
```
adchat-dashboard/
├── public/                  ← archivos estáticos
│   ├── admin.html           ← panel de administración
│   ├── dashboard.html       ← vista del cliente
│   └── _redirects           ← rutas de Cloudflare
├── functions/               ← API serverless
│   ├── _utils.js            ← utilidades compartidas
│   └── api/
│       ├── auth.js          ← POST /api/auth
│       ├── campaigns.js     ← GET/POST /api/campaigns
│       └── campaigns/
│           └── [[id]].js    ← GET/PUT/DELETE /api/campaigns/:id
└── wrangler.toml            ← configuración de Cloudflare
```

---

## Soporte / Problemas comunes

**Error: "KV namespace not found"**
→ Asegúrate de haber configurado el KV binding en el dashboard de Cloudflare (Paso 6)

**Error 401 al hacer login**
→ Verifica que la variable `ADMIN_PASSWORD` esté configurada correctamente

**El dashboard no carga**
→ Verifica que el `_redirects` esté en la carpeta `public/`

**Error al subir Excel**
→ Asegúrate de que el archivo sea .xlsx o .xls. Si no funciona, ingresa los datos manualmente.
