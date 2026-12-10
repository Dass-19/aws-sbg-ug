/**
 * Comunidad AWS en Ecuador para el mapa del Home.
 * Fuente: directorios públicos de builder.aws.com (User Groups, Student Builder Groups y
 * Community Builders) filtrados por Ecuador, revisados el 2026-12-10. Los grupos nuevos se
 * agregan a mano aquí. Las ciudades de Agraria, Central, Internacional y PUCE salen del nombre del grupo.
 */

// Contorno de Ecuador continental: Natural Earth 1:50m (dominio público), lon/lat proyectados con project().
export const ECUADOR_VIEWBOX = '0 0 580 655';
export const ECUADOR_PATH = 'M571.6 160.7 566.0 164.2 560.2 164.6 552.4 165.7 541.6 162.3 537.4 162.3 536.8 165.8 543.9 170.0 550.9 174.8 553.4 182.2 557.5 190.9 567.5 200.7 573.7 205.5 574.1 209.0 572.1 215.4 571.6 220.7 575.0 245.2 572.8 246.7 569.1 246.8 565.2 246.7 562.0 244.0 559.2 242.4 558.0 246.2 555.1 257.1 548.6 281.6 542.9 303.1 535.8 310.7 525.5 322.8 511.5 339.3 491.0 363.3 475.9 374.4 464.0 383.1 450.1 393.2 432.1 406.3 411.9 413.6 383.9 423.8 364.0 431.0 349.4 436.0 334.1 441.2 313.9 448.2 306.2 454.7 293.2 470.7 287.2 478.4 281.7 485.0 280.5 488.0 281.3 490.0 283.9 493.2 284.2 496.5 280.5 498.6 277.4 498.9 276.0 497.3 274.9 493.6 271.6 489.9 267.7 488.8 265.5 489.7 265.3 493.1 260.2 509.5 260.0 517.4 257.9 520.6 258.0 527.7 252.9 534.3 250.7 540.2 249.1 545.2 245.0 548.7 243.5 554.2 239.7 565.7 235.2 574.8 232.1 582.6 231.5 588.4 233.9 592.5 234.7 595.8 232.6 601.8 231.4 606.2 225.7 609.3 213.8 616.5 209.2 621.4 207.4 627.1 208.6 631.9 208.1 635.8 202.5 637.3 200.5 640.8 196.7 646.9 192.4 649.1 181.3 645.8 173.2 645.8 166.9 642.8 160.1 634.0 154.4 626.6 149.8 617.1 148.4 603.9 142.2 600.1 136.1 595.5 128.9 596.8 120.3 597.6 115.5 594.6 103.7 589.0 93.6 582.8 86.0 579.6 80.3 581.1 76.8 584.9 70.7 591.7 61.7 596.4 57.6 596.1 52.1 593.0 51.2 589.4 55.6 583.6 64.7 570.8 54.6 570.5 51.2 566.6 50.7 561.9 49.0 557.0 51.0 551.0 56.3 547.9 64.2 550.3 69.7 550.5 73.3 544.9 76.9 542.4 80.6 540.6 82.1 537.8 78.2 528.8 77.1 523.9 78.3 521.1 78.1 515.4 77.9 511.3 75.6 507.7 75.5 502.2 73.5 499.2 72.8 496.1 72.6 492.5 70.2 490.6 67.5 488.8 69.7 487.5 84.0 482.4 90.0 477.4 97.3 472.8 103.7 465.8 107.8 459.0 117.7 427.7 127.0 407.9 125.4 398.5 117.8 385.7 116.0 366.8 116.7 361.1 115.8 356.7 110.7 364.6 112.0 392.4 107.4 404.9 101.1 407.9 97.0 405.7 99.3 385.4 94.7 389.1 87.3 402.8 75.1 413.1 74.5 416.5 71.5 420.7 62.1 416.8 55.0 412.6 31.5 389.7 16.1 384.9 6.8 376.9 4.8 373.5 3.7 368.9 13.2 364.1 23.0 357.7 23.9 343.5 23.7 332.3 16.5 313.2 19.9 288.3 18.0 278.6 9.8 257.9 15.9 247.5 37.6 239.9 44.6 234.8 49.5 218.4 54.5 208.5 64.2 212.5 71.8 212.1 61.5 208.4 53.2 193.6 51.8 186.8 67.9 166.6 76.3 161.3 86.7 150.6 95.4 134.5 97.5 109.0 93.9 90.8 91.2 71.5 96.4 66.5 109.6 64.0 120.4 57.8 125.9 52.0 138.7 52.9 153.5 44.0 177.1 39.5 210.0 29.4 217.3 20.4 214.0 4.5 217.1 6.5 226.3 14.1 231.8 21.7 241.2 26.3 248.8 30.1 268.8 45.4 281.9 53.1 296.3 60.1 317.0 67.5 329.7 66.2 332.7 71.8 335.1 77.6 339.9 81.0 347.4 84.0 351.9 84.9 353.2 86.3 357.7 107.5 360.4 110.6 370.7 114.0 383.4 115.2 388.6 114.5 399.8 120.4 408.0 123.1 417.1 125.2 423.2 125.8 426.1 124.9 427.1 122.8 432.1 123.2 439.7 125.9 450.5 126.5 457.3 123.9 458.2 119.6 458.7 112.1 461.2 109.5 468.9 105.2 472.9 106.1 493.2 115.4 497.4 118.7 502.5 125.2 512.0 134.9 522.3 141.1 538.3 143.7 553.6 153.8 571.6 160.7ZM86.8 447.3 84.9 451.2 75.4 450.8 72.7 449.6 72.8 445.2 75.0 431.2 77.6 425.3 85.4 419.6 91.9 416.9 100.3 417.4 109.1 422.6 98.7 432.0 92.9 433.4 90.7 434.6 86.8 447.3ZM209.1 24.7 203.4 25.5 200.8 20.7 207.7 15.1 210.0 14.0 209.1 24.7Z';

/** Proyección equirectangular usada para el contorno: 100 unidades por grado. */
export const project = (lat, lng) => [(lng + 81) * 100, (1.5 - lat) * 100];

export const GROUP_TYPES = {
  sbg: { label: 'Student Builder Groups', short: 'SBG' },
  ug: { label: 'User Groups', short: 'UG' },
};

// Community Builders: el directorio solo publica el país, así que van como total sin ciudad ni nombres.
export const COMMUNITY_BUILDERS_EC = 14;

const meetup = (slug) => `https://www.meetup.com/${slug}/`;

// nudge: desplaza el cuadro para que no se pise con una ciudad vecina; se dibuja una línea al punto real.
export const EC_CITIES = [
  {
    id: 'guayaquil', name: 'Guayaquil', lat: -2.17, lng: -79.922, label: 'left',
    groups: [
      { type: 'sbg', name: 'Universidad de Guayaquil', url: meetup('aws-sbg-at-university-of-guayaquil'), isHome: true },
      { type: 'sbg', name: 'ESPOL · Campus Prosperina', url: meetup('aws-sbg-at-polytech-college-of-the-coast-campus-prosperina') },
      { type: 'sbg', name: 'Universidad Católica de Santiago de Guayaquil', url: meetup('aws-sbg-at-catholic-university-of-santiago-de-guayaquil') },
      { type: 'sbg', name: 'Universidad Bolivariana · Campus Naval', url: meetup('aws-sbg-at-bolivarian-uni-higher-inst-of-tech-naval-campus') },
      { type: 'sbg', name: 'Universidad Agraria del Ecuador · Guayaquil', url: meetup('aws-sbg-at-agrarian-university-of-ecuador-guayaquil-campus') },
      { type: 'ug', name: 'AWS User Group Ecuador', url: meetup('aws-ecuador') },
      { type: 'ug', name: 'AWS User Group Women Ecuador', url: meetup('aws-women-ecuador') },
      { type: 'ug', name: 'AWS User Group Security Ecuador', url: meetup('aws-user-group-security-ecuador') },
    ],
  },
  {
    id: 'quito', name: 'Quito', lat: -0.18, lng: -78.467, label: 'left',
    groups: [
      { type: 'sbg', name: 'Escuela Politécnica Nacional', url: meetup('aws-sbg-at-national-polytechnic-school') },
      { type: 'sbg', name: 'Universidad San Francisco de Quito', url: meetup('aws-sbg-at-san-francisco-de-quito-university') },
      { type: 'sbg', name: 'UDLA · Campus Park', url: meetup('aws-sbg-at-univ-of-the-americas-udla-park-campus') },
      { type: 'sbg', name: 'Universidad Central del Ecuador', url: meetup('aws-sbg-at-central-university-of-ecuador-quito-main-campus') },
      { type: 'sbg', name: 'Universidad Internacional del Ecuador · Quito', url: meetup('aws-sbg-at-international-university-of-ecuador-quito-campus') },
      { type: 'sbg', name: 'PUCE · Quito', url: meetup('aws-sbg-at-pontifical-cath-univ-of-ecuador-quito-campus') },
      { type: 'ug', name: 'AWS User Group Quito', url: meetup('aws-user-group-quito') },
    ],
  },
  {
    id: 'sangolqui', name: 'Sangolquí', lat: -0.326, lng: -78.448, label: 'right', nudge: [26, 34],
    groups: [{ type: 'sbg', name: 'ESPE · Campus en línea', url: meetup('aws-sbg-at-university-of-fuerzas-armadas-online-campus') }],
  },
  {
    id: 'cuenca', name: 'Cuenca', lat: -2.9, lng: -79.005, label: 'right',
    groups: [
      { type: 'sbg', name: 'Universidad de Cuenca · Balzay', url: meetup('aws-sbg-at-university-of-cuenca-balzay-campus') },
      { type: 'sbg', name: 'Universidad Politécnica Salesiana · Cuenca', url: meetup('aws-sbg-at-salesian-poly-uni-sede-matriz-cuenca') },
    ],
  },
  {
    id: 'loja', name: 'Loja', lat: -3.993, lng: -79.204, label: 'right',
    groups: [{ type: 'sbg', name: 'UTPL', url: meetup('aws-sbg-at-private-technical-university-of-loja') }],
  },
  {
    id: 'riobamba', name: 'Riobamba', lat: -1.664, lng: -78.654, label: 'right',
    groups: [{ type: 'sbg', name: 'ESPOCH', url: meetup('aws-sbg-at-polytechnic-higher-school-of-chimborazo') }],
  },
  {
    id: 'machala', name: 'Machala', lat: -3.258, lng: -79.955, label: 'left',
    groups: [{ type: 'sbg', name: 'Universidad Técnica de Machala', url: meetup('aws-sbg-at-technical-university-of-machal-campus-matriz') }],
  },
  {
    id: 'milagro', name: 'Milagro', lat: -2.134, lng: -79.594, label: 'right', nudge: [22, -22],
    groups: [{ type: 'sbg', name: 'UNEMI', url: meetup('aws-sbg-at-state-university-of-milagro-milagro-main-campus') }],
  },
  {
    id: 'manta', name: 'Manta', lat: -0.967, lng: -80.709, label: 'bottom',
    groups: [{ type: 'sbg', name: 'ULEAM', url: meetup('aws-sbg-at-universidad-laica-eloy-alfaro-de-manabi') }],
  },
  {
    id: 'ibarra', name: 'Ibarra', lat: 0.352, lng: -78.122, label: 'right',
    groups: [{ type: 'sbg', name: 'Universidad Técnica del Norte', url: meetup('aws-sbg-at-technical-university-of-the-north') }],
  },
  {
    id: 'urcuqui', name: 'Urcuquí', lat: 0.418, lng: -78.197, label: 'left', nudge: [-30, -18],
    groups: [{ type: 'sbg', name: 'Yachay Tech', url: meetup('aws-sbg-at-yachay-tech-university') }],
  },
  {
    id: 'tulcan', name: 'Tulcán', lat: 0.812, lng: -77.717, label: 'right',
    groups: [{ type: 'sbg', name: 'Universidad Politécnica Estatal del Carchi', url: meetup('aws-sbg-at-carchi-state-polytechnic-university') }],
  },
];
