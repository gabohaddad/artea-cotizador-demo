# ARTEA · Demo del cotizador

Cotizador interactivo de acabados decorativos. Calcula propuestas para venta de productos, trabajos llave en mano por m² y diseños de precio fijo.

Interactive quoting demo for decorative finishes. Explore product sales, turnkey pricing per square meter, and fixed-price proposals.

## Prueba rápida

Abre **Nueva cotización**, introduce un cliente ficticio y elige **Venta de productos**. Selecciona un acabado, indica la cantidad y añádelo a la propuesta. Revisa el total y genera el PDF de prueba.

Los importes del catálogo son ficticios. Los borradores, las propuestas y los abonos de prueba se guardan en el navegador. La demo no requiere cuenta ni conexión a la base de datos de producción. El envío externo está desactivado.

## Publicación

Sitio estático para GitHub Pages. En **Settings → Pages**, selecciona **Deploy from a branch**, rama **main**, carpeta **/ (root)**. Para una prueba local, ejecuta `python -m http.server 8000` en esta carpeta e ingresa a `http://localhost:8000`.
