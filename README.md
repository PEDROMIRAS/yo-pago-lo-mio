# Yo pago lo mío

Calculadora para repartir la cuenta de una cena de grupo. Eliges el restaurante, apuntas quién está en la mesa y qué ha pedido cada uno (con raciones compartidas), y la app te dice cuánto le toca a cada persona y quién tiene que pagar a quién. También se puede pagar a partes iguales.

**En uso:** <https://pedromiras.github.io/yo-pago-lo-mio/>

Es una web estática (React + Vite + TypeScript, estilos con Tailwind y animaciones con Motion) que se instala en el móvil y funciona sin conexión después de la primera visita, cartas incluidas.

## Qué hace

- **Portada:** qué es la app, la cena guardada (para continuarla) y **Nueva cena**, que lleva a elegir restaurante.
- **Gente:** apuntas a quién hay en la mesa. Tocar un nombre lleva a la carta para añadirle platos.
- **Carta:** buscador (por nombre, categoría o ingrediente), saltos por categoría y, en cada plato, sus ingredientes si la carta los da. Al tocar un plato eliges cantidad y quién lo comparte (cada persona que marcas suma uno a la cantidad); si ese grupo ya lo tenía, se suma a su cantidad; debajo, **Ya pedido** muestra los grupos que ya lo tienen para cambiar la cantidad, añadir o quitar a alguien (suma o resta una unidad) o borrarlos.
- **Mitad y mitad:** en las pizzas que lo permiten se elige la otra mitad; se apunta como "½ Atún + ½ Hawaiana" al precio de la más cara y cuenta en el "Ya pedido" de las dos.
- **Resumen:** lo que le toca a cada uno (por consumo o a partes iguales), lo compartido por cada grupo (editable; añadir o quitar a alguien de un grupo suma o resta una unidad a cada plato) y lo pedido.
- **Pagar:** lo que ha puesto cada uno (o **Pagó todo**), lo que falta o sobra y quién paga a quién. **Compartir con el grupo** manda el resumen por el menú del móvil, y hay enlaces directos a WhatsApp y Telegram.
- **Deshacer:** borrar un plato o quitar a alguien se puede deshacer durante unos segundos.
- La cena se guarda en el navegador; si no deja guardar, la app lo avisa.

## Restaurantes

| Id | Restaurante |
| --- | --- |
| `padillas` | Merendero Padilla |
| `l-atelier` | L’Atelier (pizzas, con ingredientes; mitad y mitad en todas menos Pizza de Ajo y Burrata) |

## Desarrollo

```bash
npm install
npm run dev     # http://localhost:5173
npm test        # tests de la lógica (Vitest)
npm run build   # build de producción en dist/
```

Los iconos de `public/` salen de `public/logo.svg`; si cambia el logo, regenéralos con `npx @vite-pwa/assets-generator --preset minimal-2023 public/logo.svg`.

La lógica (dinero en céntimos, cálculos, cartas, guardado) está en `src/lib/` con sus tests; la interfaz en `src/components/`.

## Añadir un restaurante

1. Crea `public/restaurantes/<id>.json` (id en minúsculas, sin tildes, con guiones):

   ```json
   {
     "nombre": "Merendero Padilla",
     "carta": [
       { "categoria": "Raciones", "nombre": "Morcilla", "precio": 6.5 },
       { "categoria": "Raciones", "nombre": "Morcilla (media)", "precio": 3.5 },
       { "categoria": "Pizzas", "nombre": "Hawaiana", "precio": 12, "descripcion": "Tomate, jamón York, piña natural, queso, olivas", "mitad": true }
     ]
   }
   ```

   Precio en euros, como número. Si un plato tiene varios tamaños, pon un producto por tamaño. `descripcion` es opcional: úsala para los ingredientes cuando la carta los dé. `"mitad": true` marca las pizzas que se pueden pedir mitad y mitad (con otra que también lo tenga; se cobra la más cara).

2. Añade el restaurante a `public/restaurantes/index.json`:

   ```json
   [{ "id": "padillas", "nombre": "Merendero Padilla" }]
   ```

3. Ejecuta `npm test`: comprueba que cada restaurante de la lista tiene su fichero y que la carta es válida.

4. Añádelo a la tabla de **Restaurantes** de este README.

## Publicar

La app se publica en GitHub Pages con cada push a `main` (`.github/workflows/deploy.yml`, que antes pasa los tests). La primera vez hay que activar Pages en el repo: **Settings → Pages → Source: GitHub Actions**.

## Instalar en el móvil

Abre la web en el móvil y elige **Añadir a pantalla de inicio** (Safari: botón Compartir; Chrome: menú ⋮). Después funciona sin cobertura. Las versiones nuevas se cargan al volver a abrir la app.
