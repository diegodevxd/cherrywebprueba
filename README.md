# Cherry Digital (`cherrycode.dev`)

Sitio web estático de **Cherry Digital**, desarrollado en HTML, CSS y JavaScript puro para despliegue en Vercel.

## Minificación reproducible (`script.min.js` y `style.min.css`)

Los archivos publicados en producción (`script.min.js` y `style.min.css`) se generan a partir de `script.js` y `style.css` con [esbuild](https://esbuild.github.io/) mediante `npx` (sin instalar `node_modules` en el repositorio).

Después de editar `script.js` o `style.css`, ejecuta:

```bash
node scripts/minify.mjs
```

Para comprobar que los archivos minificados están sincronizados con el código fuente:

```bash
node scripts/minify.mjs --check
```

Si actualizas estilos o scripts, recuerda incrementar el parámetro de caché `?v=` en los archivos HTML que los referencian.
