import { OriginalBallPhoto } from '../models/ball.model';

/**
 * Foto del balón original de cada Mundial; va debajo de la historia en `/detail/:mundial` y
 * `/detail/:mundial/info`. Fotos de Wikimedia Commons con licencia libre (dominio público,
 * CC BY o CC BY-SA), recortadas en cuadrado y optimizadas en `public/originals/` (WebP, 1000 px
 * como máximo). Las de los años 50 solo existen en baja resolución: la ficha nunca las muestra
 * más grandes que su tamaño real. El crédito se muestra debajo de cada foto.
 */
export const ORIGINAL_BALL_PHOTOS: Readonly<Record<string, OriginalBallPhoto>> = {
  'uruguay-1930-tiento-t-model': {
    src: '/originals/uruguay-1930-tiento-t-model.webp',
    width: 600,
    height: 600,
    alt: 'Balón T-Model de cuero marrón, cerrado con cordón, de la final del Mundial de 1930, en una vitrina',
    caption:
      'El T-Model, el balón que puso Uruguay para el segundo tiempo de la final de 1930. Se exhibe en el Museo Nacional del Fútbol de Inglaterra.',
    credit: {
      author: 'Oldelpaso',
      license: 'CC BY-SA 3.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Copa_1930_URU.jpg',
    },
  },
  'italia-1934-federale-102': {
    src: '/originals/italia-1934-federale-102.webp',
    width: 750,
    height: 750,
    alt: 'Balón Federale 102 de cuero marrón con cordón, del Mundial de Italia 1934',
    caption:
      'El Federale 102: cuero cosido a mano y cordón de algodón, fabricado en Roma para el Mundial de 1934.',
    credit: {
      author: 'MDBR',
      license: 'CC BY-SA 3.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Federale_102.jpg',
    },
  },
  'francia-1938-allen': {
    src: '/originals/francia-1938-allen.webp',
    width: 1000,
    height: 1000,
    alt: 'Balón Allen de cuero oscuro con cordón, del Mundial de Francia 1938, sobre un soporte',
    caption:
      'El Allen, balón del Mundial de Francia 1938, en las colecciones del Museo del Fútbol de Florencia.',
    credit: {
      author: 'Sailko',
      license: 'CC BY 3.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/3.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Pallone_del_mondiale_di_francia_1938.JPG',
    },
  },
  'brasil-1950-duplo-t': {
    src: '/originals/brasil-1950-duplo-t.webp',
    width: 305,
    height: 305,
    alt: 'Balón Superball Duplo T de cuero claro, del Mundial de Brasil 1950',
    caption:
      'El Superball Duplo T, el primer balón de un Mundial sin cordón: se inflaba por una válvula.',
    credit: {
      author: 'MDBR',
      license: 'CC BY-SA 3.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Duplo_T-1950.jpg',
    },
  },
  'suiza-1954-swiss-world-champion': {
    src: '/originals/suiza-1954-swiss-world-champion.webp',
    width: 400,
    height: 400,
    alt: 'Balón amarillo Swiss World Champion con la cruz suiza, del Mundial de 1954',
    caption:
      'El Swiss World Champion, fabricado en Basilea: el primer balón de un Mundial con 18 paneles.',
    credit: {
      author: 'MDBR',
      license: 'CC BY-SA 3.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Swiss_World_Champion-1954.jpg',
    },
  },
  'suecia-1958-top-star': {
    src: '/originals/suecia-1958-top-star.webp',
    width: 320,
    height: 320,
    alt: 'Balón amarillo Top Star con la inscripción VM-bollen, del Mundial de Suecia 1958',
    caption:
      'El Top Star, elegido en una prueba a ciegas entre 102 balones para el Mundial de Suecia 1958.',
    credit: {
      author: 'MDBR',
      license: 'CC BY-SA 3.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Top_Star-1958.jpg',
    },
  },
  'chile-1962-crack': {
    src: '/originals/chile-1962-crack.webp',
    width: 510,
    height: 510,
    alt: 'Balón Crack de cuero claro con el sello del fabricante Zamora, del Mundial de Chile 1962',
    caption: 'El Crack, hecho en Chile por Custodio Zamora para el Mundial de 1962.',
    credit: {
      author: 'MDBR',
      license: 'CC BY-SA 3.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Crack-1962.jpg',
    },
  },
  'inglaterra-1966-challenge-4-star': {
    src: '/originals/inglaterra-1966-challenge-4-star.webp',
    width: 1000,
    height: 1000,
    alt: 'Balón naranja de cuero Challenge 4-Star, el de la final del Mundial de 1966',
    caption:
      'El balón naranja de la final de 1966, la que Inglaterra le ganó 4-2 a Alemania Occidental en Wembley.',
    credit: {
      author: 'Ben Sutherland',
      license: 'CC BY 2.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/2.0',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Close-up_of_the_ball_from_the_1966_World_Cup_Final_(3302542219).jpg',
    },
  },
  'mexico-1970-telstar': {
    src: '/originals/mexico-1970-telstar.webp',
    width: 860,
    height: 860,
    alt: 'Balón adidas Telstar Durlast de paneles blancos y negros, del Mundial de México 1970, en una vitrina',
    caption:
      'El Telstar: sus 32 paneles blancos y negros se pensaron para verse bien en los televisores en blanco y negro.',
    credit: {
      author: 'Chong Fat',
      license: 'Dominio público',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:1970_TelstarDurlast.jpg',
    },
  },
  'alemania-1974-telstar-durlast': {
    src: '/originals/alemania-1974-telstar-durlast.webp',
    width: 1000,
    height: 1000,
    alt: 'Balón adidas Telstar Durlast con el texto «Official World Cup 1974», en exhibición',
    caption:
      'El Telstar Durlast de 1974, con la leyenda «Official World Cup 1974» impresa en sus paneles.',
    credit: {
      author: 'Florian K',
      license: 'CC BY-SA 2.5',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.5',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Fifaworldcup1974.JPG',
    },
  },
  'argentina-1978-tango': {
    src: '/originals/argentina-1978-tango.webp',
    width: 814,
    height: 814,
    alt: 'Balón adidas Tango Durlast blanco con las tríadas negras, del Mundial de Argentina 1978',
    caption:
      'El Tango Durlast: sus tríadas negras dibujan 12 círculos y abrieron la familia Tango.',
    credit: {
      author: 'Chong Fat',
      license: 'Dominio público',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:1978_TangoDurlast.jpg',
    },
  },
  'espana-1982-tango-espana': {
    src: '/originals/espana-1982-tango-espana.webp',
    width: 1000,
    height: 1000,
    alt: 'Balón adidas Tango España en una vitrina, del Mundial de España 1982',
    caption:
      'El Tango España, el último balón de cuero de un Mundial, con costuras selladas contra el agua.',
    credit: {
      author: 'Warren Rohner',
      license: 'CC BY-SA 2.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Adidas_Tango_Espa%C3%B1a.jpg',
    },
  },
  'mexico-1986-azteca': {
    src: '/originals/mexico-1986-azteca.webp',
    width: 1000,
    height: 1000,
    alt: 'Balón adidas Azteca México con grecas negras, del Mundial de México 1986',
    caption:
      'El Azteca, el primer balón sintético de un Mundial, con grecas inspiradas en la arquitectura azteca.',
    credit: {
      author: 'Shine 2010',
      license: 'CC BY 2.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/2.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:1986_-_Azteca_(Mexico).jpg',
    },
  },
  'italia-1990-etrusco-unico': {
    src: '/originals/italia-1990-etrusco-unico.webp',
    width: 1000,
    height: 1000,
    alt: 'Balón adidas Etrusco Unico con cabezas de león etruscas, del Mundial de Italia 1990',
    caption:
      'El Etrusco Unico, con cabezas de león etruscas en sus tríadas. También se usó en la Eurocopa de 1992.',
    credit: {
      author: 'Liondartois',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:World_Cup_1990_%26_Euro_1992_ball.JPG',
    },
  },
  'estados-unidos-1994-questra': {
    src: '/originals/estados-unidos-1994-questra.webp',
    width: 883,
    height: 883,
    alt: 'Balón adidas Questra blanco con estrellas en sus tríadas, del Mundial de Estados Unidos 1994',
    caption: 'El Questra, con una capa de espuma que lo hizo más rápido y suave al toque.',
    credit: {
      author: 'Chong Fat',
      license: 'Dominio público',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:1994_Questra.jpg',
    },
  },
  'francia-1998-tricolore': {
    src: '/originals/francia-1998-tricolore.webp',
    width: 535,
    height: 535,
    alt: 'Balón adidas Tricolore azul, blanco y rojo, del Mundial de Francia 1998',
    caption:
      'El Tricolore, el primer balón multicolor de un Mundial, con los colores de la bandera de Francia.',
    credit: {
      author: 'Fma12',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Pelota_adidas_tricolore_official.jpg',
    },
  },
  'corea-japon-2002-fevernova': {
    src: '/originals/corea-japon-2002-fevernova.webp',
    width: 1000,
    height: 1000,
    alt: 'Balón adidas Fevernova dorado y rojo, del Mundial de Corea y Japón 2002, en un museo',
    caption:
      'El Fevernova, el balón de Corea-Japón 2002, en el Museo Alemán del Fútbol de Dortmund.',
    credit: {
      author: 'Nicola',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Deutsches_Fu%C3%9Fballmuseum_2015_2-Fevernova.jpg',
    },
  },
  'alemania-2006-teamgeist': {
    src: '/originals/alemania-2006-teamgeist.webp',
    width: 806,
    height: 806,
    alt: 'Balón adidas +Teamgeist del partido Brasil-Croacia del Mundial de Alemania 2006',
    caption:
      'El +Teamgeist del Brasil-Croacia de 2006: cada partido tuvo su balón, con los equipos, la fecha y el estadio impresos.',
    credit: {
      author: 'Jürgen Siebert',
      license: 'CC BY-SA 3.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Teamgeist_Ball_World_Cup_2006_Brazil_vs._Croatia.jpg',
    },
  },
  'sudafrica-2010-jabulani': {
    src: '/originals/sudafrica-2010-jabulani.webp',
    width: 1000,
    height: 1000,
    alt: 'Balón adidas Jabulani blanco con bordes rojos y negros y el logo del Mundial de Sudáfrica 2010, sostenido por un maniquí',
    caption:
      'El Jabulani, el balón de Sudáfrica 2010: 8 paneles unidos con calor y una textura en relieve para mejorar su vuelo.',
    credit: {
      author: 'BrokenSphere',
      license: 'CC BY-SA 3.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Adidas_2010_FIFA_World_Cup_Germany_gear.JPG',
    },
  },
  'brasil-2014-brazuca': {
    src: '/originals/brasil-2014-brazuca.webp',
    width: 796,
    height: 796,
    alt: 'Balón adidas Brazuca con aspas azules, naranjas y verdes, sobre un soporte en el césped',
    caption:
      'El Brazuca, balón de Brasil 2014: sus 6 paneles en forma de hélice lo hicieron mucho más estable que el Jabulani.',
    credit: {
      author: 'Robo Michalec',
      license: 'CC0',
      licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/deed.en',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Adidas_brazuca.jpg',
    },
  },
  'rusia-2018-telstar-18': {
    src: '/originals/rusia-2018-telstar-18.webp',
    width: 784,
    height: 784,
    alt: 'Balón adidas Telstar 18 con paneles pixelados en blanco y negro',
    caption: 'El Telstar 18, homenaje al Telstar de 1970, en un partido Rusia-Argentina.',
    credit: {
      author: 'Дмитрий Садовников',
      license: 'CC BY-SA 3.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Adidas_Telstar_18_in_Russia_vs._Argentina.jpg',
    },
  },
  'catar-2022-al-rihla': {
    src: '/originals/catar-2022-al-rihla.webp',
    width: 1000,
    height: 1000,
    alt: 'Balón adidas Al Rihla blanco con trazos de colores, del Mundial de Catar 2022',
    caption: 'El Al Rihla, el balón de Catar 2022. Su nombre significa «el viaje» en árabe.',
    credit: {
      author: 'HyperionLEO',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Al-Rihla.jpg',
    },
  },
  'norteamerica-2026-trionda': {
    src: '/originals/norteamerica-2026-trionda.webp',
    width: 657,
    height: 657,
    alt: 'Balón adidas Trionda con paneles rojo, verde y azul, del Mundial de 2026',
    caption:
      'El Trionda, el balón de Norteamérica 2026, con los colores de los tres países anfitriones.',
    credit: {
      author: 'User34790',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Trionda_(cropped).jpg',
    },
  },
};
