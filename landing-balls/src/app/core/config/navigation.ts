/** Enlaces de la navegación. `fragment` debe coincidir con el `id` de la sección del home. */
export interface NavItem {
  label: string;
  path: string;
  fragment?: string;
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Colección', path: '/', fragment: 'catalogo' },
  { label: 'Presentaciones', path: '/', fragment: 'presentaciones' },
  { label: 'Regalos', path: '/regalos-para-hinchas' },
  { label: 'Cómo comprar', path: '/', fragment: 'como-comprar' },
  { label: 'Nosotros', path: '/', fragment: 'nosotros' },
  { label: 'Preguntas', path: '/', fragment: 'preguntas' },
  { label: 'Contacto', path: '/', fragment: 'contacto' },
];
