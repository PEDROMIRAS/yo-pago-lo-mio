import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { CaretDown, Check } from '@phosphor-icons/react';
import { exitFast } from '../motion';

type Opcion = { valor: string; texto: string };

/**
 * En vez de <select>: la lista sale con el aspecto de la app y no con la del sistema.
 * Se cierra al elegir, al tocar fuera o con Esc (sin cerrar la hoja en la que esté); flechas para moverse.
 */
export function Desplegable(props: {
  id?: string;
  label?: string;
  valor: string;
  opciones: Opcion[];
  vacio?: string; // texto del botón cuando `valor` no es ninguna opción ("Añadir a…")
  onChange: (valor: string) => void;
  className?: string;
}) {
  const { id, label, valor, opciones, vacio = '', onChange, className = '' } = props;
  const [abierto, setAbierto] = useState(false);
  // al final de una hoja no cabe debajo: se abre hacia arriba
  const [arriba, setArriba] = useState(false);
  const caja = useRef<HTMLDivElement>(null);
  const boton = useRef<HTMLButtonElement>(null);
  const lista = useId();
  const autoId = useId();
  const botonId = id ?? autoId;
  const actual = opciones.find(o => o.valor === valor);

  const cerrar = () => {
    setAbierto(false);
    boton.current?.focus();
  };

  useEffect(() => {
    if (!abierto) return;
    const el = caja.current;
    (el?.querySelector<HTMLElement>('[aria-selected="true"]') ?? el?.querySelector<HTMLElement>('[role="option"]'))?.focus();
    const fuera = (e: PointerEvent) => {
      if (!el?.contains(e.target as Node)) setAbierto(false);
    };
    // en captura y con preventDefault: el <dialog> de la hoja no recibe el Esc
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopPropagation();
      cerrar();
    };
    document.addEventListener('pointerdown', fuera);
    document.addEventListener('keydown', esc, true);
    return () => {
      document.removeEventListener('pointerdown', fuera);
      document.removeEventListener('keydown', esc, true);
    };
  }, [abierto]);

  return (
    <div ref={caja} className={`relative ${className}`}>
      <button
        ref={boton}
        id={botonId}
        type="button"
        className="btn w-full justify-between bg-surface px-3 active:scale-100"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={abierto}
        aria-controls={lista}
        onClick={() => {
          const r = boton.current?.getBoundingClientRect();
          // max-h-64 (256px) + margen
          if (!abierto && r) setArriba(window.innerHeight - r.bottom < 272 && r.top > window.innerHeight - r.bottom);
          setAbierto(a => !a);
        }}
      >
        <span className={`min-w-0 truncate ${actual ? '' : 'text-muted'}`}>{actual?.texto ?? vacio}</span>
        <CaretDown size={16} className={`shrink-0 text-muted transition-transform duration-200 ${abierto ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {abierto && (
          <m.ul
            id={lista}
            role="listbox"
            // sin label propio (lo pone un <label htmlFor>), la lista se nombra con el botón
            aria-labelledby={botonId}
            className={`absolute inset-x-0 z-30 max-h-64 overflow-y-auto rounded-box border border-line bg-surface p-1 shadow-soft ${arriba ? 'bottom-full mb-1 origin-bottom' : 'top-full mt-1 origin-top'}`}
            initial={{ opacity: 0, y: arriba ? 4 : -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: arriba ? 4 : -4, transition: exitFast }}
            onKeyDown={e => {
              if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
              e.preventDefault();
              const xs = [...e.currentTarget.querySelectorAll<HTMLElement>('[role="option"]')];
              const i = xs.indexOf(document.activeElement as HTMLElement);
              xs[(i + (e.key === 'ArrowDown' ? 1 : -1) + xs.length) % xs.length]?.focus();
            }}
          >
            {opciones.map(o => {
              const elegida = o.valor === valor;
              return (
                <li key={o.valor} role="none">
                  <button
                    type="button"
                    role="option"
                    aria-selected={elegida}
                    className="flex min-h-11 w-full items-center gap-2 rounded-control px-3 text-left transition-colors duration-150 hover:bg-line/60 focus-visible:bg-line/60 focus-visible:outline-0 active:bg-line/60"
                    onClick={() => {
                      cerrar();
                      onChange(o.valor);
                    }}
                  >
                    <span className="min-w-0 flex-1">{o.texto}</span>
                    {elegida && <Check size={18} className="shrink-0 text-accent" />}
                  </button>
                </li>
              );
            })}
          </m.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
