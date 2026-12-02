// Points de vue nommés, choisis près des angles des photos de référence (Wikimedia Commons).
// Repère : +x au nord, +z à l'est (Pariser Platz), 1 unité = 1 m.
export const VIEWPOINTS = [
  {
    id: 'facade',
    label: 'Façade est',
    icon: 'account_balance',
    // comme « Brandenburger Tor abends » : de face, depuis la Pariser Platz
    position: [0, 4.5, 56],
    target: [0, 13.4, 0],
  },
  {
    id: 'aerien',
    label: 'Vue aérienne',
    icon: 'flight',
    // comme « Brandenburg-Gate-Berlin » : drone au-dessus de la place, vers l'ouest
    position: [0, 52, 118],
    target: [0, 6, -12],
  },
  {
    id: 'trois-quarts',
    label: 'Trois-quarts ouest',
    icon: '3d_rotation',
    // comme « Berlin, Brandenburger Tor 2019 6331 » : depuis l'autre côté de la rue, à l'ouest
    position: [30, 4.5, -62],
    target: [-2, 11, 0],
  },
  {
    id: 'quadrige',
    label: 'Quadrige',
    icon: 'zoom_in',
    // comme « A quadriga atop the Brandenburger Gate » : téléobjectif sur l'attique
    position: [0, 17.5, 26],
    target: [0, 21.2, 0],
  },
];

export const DEFAULT_VIEW = 'facade';

export function viewById(id) {
  return VIEWPOINTS.find((v) => v.id === id) || null;
}
