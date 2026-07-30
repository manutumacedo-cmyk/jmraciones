/**
 * MissingVariantsNotice — aviso de que un producto sin raciones no se publica
 *
 * El catálogo oculta los productos que no tienen ninguna ración cargada
 * (no tienen precio ni stock, así que no son comprables). Sin este aviso el
 * admin muestra el producto como "Publicado" y parece que la creación falló.
 */

interface MissingVariantsNoticeProps {
  /** Link a la sección de raciones; si se omite, solo se muestra el texto. */
  href?: string;
}

export function MissingVariantsNotice({ href }: MissingVariantsNoticeProps) {
  return (
    <div className="p-4 rounded-lg bg-amber-50 border border-amber-300 text-amber-900">
      <p className="font-semibold">Este producto todavía no aparece en el catálogo</p>
      <p className="text-sm mt-1">
        Le falta al menos una ración (peso y precio). Agregá una abajo, en
        &quot;Raciones&quot;, y se publica solo.
      </p>
      {href && (
        <a href={href} className="inline-block mt-2 text-sm font-semibold underline">
          Agregar la primera ración
        </a>
      )}
    </div>
  );
}
