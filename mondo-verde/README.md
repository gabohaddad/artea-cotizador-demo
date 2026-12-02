# Mondo Verde · Guía de uso del taller artesanal

[Probar la demo pública](https://gabohaddad.github.io/artea-cotizador-demo/mondo-verde/?v=taller) · [Read in English](README.en.md)

Mondo Verde reúne en un mismo taller el inventario, las recetas, las compras, la planificación de lotes y el seguimiento de ventas. La demo incluye recetas, existencias, un lote, una caja y una venta ficticios. Guarda tus cambios en el navegador. Usa datos y comprobantes de prueba.

## Recorrido rápido

1. Abre **Inicio** para ver los indicadores del taller. Observa la moneda del encabezado antes de interpretar los importes.
2. En **Recetas**, abre **Salsa de tomate y pimiento**. Revisa los pesos comprado y limpio, el peso final de referencia y el costo de la receta.
3. Pulsa **Planificar producción**. Elige planificar **Por kilos finales** o **Por cantidad de envases**. Revisa las cantidades calculadas, confirma el peso real y registra el lote.
4. En **Cajas de regalo**, combina unidades disponibles de un lote con un producto comprado, como el té de ejemplo. Selecciona un empaque y revisa el costo de la caja.
5. En **Ventas**, pulsa **Registrar venta**. Selecciona un lote o una caja con existencias, indica cantidad, total y monto cobrado, y guarda. Consulta qué queda por cobrar.

## Qué hacer en cada pestaña

### Inicio

Consulta el resumen de actividad. El selector **Moneda** cambia la moneda mostrada. Revisa los costos cargados en esa unidad monetaria antes de usar los importes. **Respaldo** descarga una copia de los datos de trabajo en JSON.

### Insumos

Pulsa **Nuevo insumo** para crear un ingrediente, envase, empaque, producto comprado o accesorio. Indica unidad y costo por unidad comprada. Si agregas un envase, registra su capacidad cuando corresponda. En **Editar** puedes corregir los datos de un insumo. Las existencias cambian con compras y consumo de producción. Usa kilogramos para los ingredientes que vas a incorporar a las recetas.

### Recetas

Pulsa **Nueva receta**, agrega los ingredientes y registra sus pesos comprados y limpios y el rendimiento final de la preparación. El costo usa el peso comprado, mientras que los pesos limpios y finales ayudan a interpretar la merma. Si te falta un dato de limpieza, puedes consultarlo mediante la referencia teórica disponible en la demo o registrar una medición real. Usa el detalle de la receta para comparar cantidades y costos antes de planificar.

### Compras

En **Registrar salida / compra**, registra los productos, cantidades, importes y transporte. Puedes adjuntar una foto de prueba y guardar un borrador para completarlo después. Al confirmar la compra, las existencias reflejan su entrada. Si queda un saldo, abre la compra y pulsa **Registrar abono** para actualizar lo pagado.

### Producción

Elige una receta completa y define si quieres producir por peso final o por número de envases. Selecciona las presentaciones y revisa la estimación de ingredientes. Confirma el consumo, los costos adicionales y el peso final con tus datos de prueba. Al guardar, se descuentan los insumos y envases utilizados y se crea el lote con su costo por unidad. En **Registrar pesajes** puedes registrar pesos netos por producto, envase y lote para compararlos después.

### Cajas de regalo

Combina productos de lotes existentes y complementos comprados. Elige las cantidades, el empaque y los costos adicionales. El costo suma el contenido, el empaque y los extras. Al crear la caja, se descuentan las unidades utilizadas de las existencias correspondientes.

### Ventas

Selecciona un producto de un lote o una caja, la cantidad vendida, el total y el importe cobrado. La operación descuenta las existencias y permite revisar el total vendido, lo cobrado y el saldo. El importe cobrado debe estar dentro del total de la venta.

## Consejos para probar

- Si falta un producto al crear una caja o venta, revisa las existencias del lote o registra una producción de ejemplo.
- Si un lote no se puede guardar, revisa que la receta esté completa y que tanto los ingredientes como los envases tengan existencias.
- Pulsa **Reiniciar demo** para volver al taller ficticio inicial. Se eliminan los cambios de esta demo en ese navegador.
