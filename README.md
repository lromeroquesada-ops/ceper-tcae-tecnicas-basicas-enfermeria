# Técnicas Básicas de Enfermería · TCAE

CEPER GENERACIÓN DEL 27. Creado por Luis Romero.

Aula estática en HTML, CSS y JavaScript, sin dependencias externas.

- 500 preguntas originales con cuatro opciones y explicación.
- 24 unidades del manual y una introducción sobre el rol del TCAE: 20 preguntas por bloque.
- Test global de 500 preguntas y simulacro equilibrado de 50: dos de cada bloque.
- Repaso de falladas: cada error vuelve a aparecer hasta acertarlo.
- Guardado de progreso y de la práctica en el navegador; clave de entrada: LUISROMERO.
- Letra ajustable, contraste, teclado, reflujo en móvil y reducción de movimiento.
- Uso offline tras una primera carga web completa con un navegador compatible; el pie indica su estado.

## Contenidos

El banco editable está en `question-bank.json`. La página incorpora una copia para funcionar también al abrir el HTML localmente. Las fuentes y los enlaces de contraste se muestran en el aula. La paginación remite al visor de las dos partes del PDF aportado. Los PDF del manual no se incluyen en el repositorio.

El acceso por contraseña es una puerta de entrada local, no autenticación en servidor. El progreso está vinculado al navegador y puede perderse si se borran sus datos.

## Publicación

Servir los archivos desde la raíz de la rama principal mediante GitHub Pages. La caché del servicio tiene un nombre propio y no borra otras aulas del mismo dominio.

## Comprobaciones

Ejecutar `node tests/core.test.cjs` para validar integridad del banco, equilibrio del simulacro, guardado y repaso de errores.
