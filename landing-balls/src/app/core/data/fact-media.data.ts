import { FactMedia } from '../models/ball.model';

/**
 * Título corto y foto de cada dato curioso, en el mismo orden que `Ball.facts`.
 * Fotos de Wikimedia Commons con licencia libre (dominio público, CC0, CC BY o CC BY-SA),
 * recortadas a 1,48:1 y optimizadas en `public/facts/`. El crédito se muestra en la ficha.
 */
export const FACT_MEDIA: Readonly<Record<string, readonly FactMedia[]>> = {
  'uruguay-1930-tiento-t-model': [
    {
      title: 'Una final, dos balones',
      image: {
        src: '/facts/uruguay-1930-tiento-t-model-0.webp',
        width: 1200,
        height: 811,
        alt: 'Los balones de Argentina y Uruguay usados en la final de 1930, en una vitrina del Museo Nacional del Fútbol de Mánchester',
        credit: {
          author: 'Ben Sutherland',
          license: 'CC BY 2.0',
          licenseUrl: 'https://creativecommons.org/licenses/by/2.0',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Balls_from_the_1930_World_Cup_final.jpg',
        },
      },
    },
    {
      title: 'El cordón que dolía',
      image: {
        src: '/facts/uruguay-1930-tiento-t-model-1.webp',
        width: 1200,
        height: 811,
        alt: 'Balón de cuero de la final de 1930 con su abertura cerrada por un cordón',
        credit: {
          author: 'Oldelpaso',
          license: 'CC BY-SA 3.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:1930_World_Cup_Final_ball_Argentina.jpg',
        },
      },
    },
    {
      title: 'Cuero que pesaba',
      image: {
        src: '/facts/uruguay-1930-tiento-t-model-2.webp',
        width: 1193,
        height: 806,
        alt: 'Balón de cuero cosido a mano de la final de 1930, gastado por el uso',
        credit: {
          author: 'Oldelpaso',
          license: 'CC BY-SA 3.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:1930_World_Cup_Final_Ball_Uruguay.jpg',
        },
      },
    },
    {
      title: 'Un estadio para el centenario',
      image: {
        src: '/facts/uruguay-1930-tiento-t-model-3.webp',
        width: 1200,
        height: 811,
        alt: 'Vista aérea en blanco y negro del Estadio Centenario de Montevideo, lleno durante la final de 1930',
        credit: {
          author: 'autor desconocido',
          license: 'Dominio público',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Vista_a%C3%A9rea_del_Estadio_Centenario_durante_la_final_del_primer_Campeonato_Mundial_de_F%C3%BAtbol_change.jpg',
        },
      },
    },
    {
      title: 'El primer gol',
      image: {
        src: '/facts/uruguay-1930-tiento-t-model-4.webp',
        width: 1037,
        height: 701,
        alt: 'Foto de equipo de la selección de Francia en el Mundial de 1930, con Lucien Laurent entre sus jugadores',
        credit: {
          author: 'autor desconocido',
          license: 'Dominio público',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:L%27%C3%A9quipe_de_France_de_football_%C3%A0_la_Coupe_du_monde_1930_(face_%C3%A0_l%27Argentine).jpg',
        },
      },
    },
  ],
  'italia-1934-federale-102': [
    {
      title: 'Había que clasificarse',
      image: {
        src: '/facts/italia-1934-federale-102-0.webp',
        width: 929,
        height: 628,
        alt: 'Mapa de las selecciones que jugaron la eliminatoria del Mundial de 1934',
        credit: {
          author: 'Dufo',
          license: 'CC BY 3.0',
          licenseUrl: 'https://creativecommons.org/licenses/by/3.0',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Qualification_for_the_1934_FIFA_World_Cup.png',
        },
      },
    },
    {
      title: 'El campeón no fue',
      image: {
        src: '/facts/italia-1934-federale-102-1.webp',
        width: 1200,
        height: 811,
        alt: 'La selección de Uruguay, campeona de 1930, posando para una foto de equipo',
        credit: {
          author: 'autor desconocido',
          license: 'Dominio público',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Uruguay_national_football_team_1930.jpg',
        },
      },
    },
    {
      title: 'Final con tiempo extra',
      image: {
        src: '/facts/italia-1934-federale-102-2.webp',
        width: 799,
        height: 540,
        alt: 'Formación de Italia, campeona del Mundial de 1934, en una foto coloreada',
        credit: {
          author: 'Ittikora',
          license: 'CC BY 4.0',
          licenseUrl: 'https://creativecommons.org/licenses/by/4.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Italiaans_elftal_WK_1934.png',
        },
      },
    },
    {
      title: 'Gol en la prórroga',
      image: {
        src: '/facts/italia-1934-federale-102-3.webp',
        width: 1200,
        height: 811,
        alt: 'La selección de Italia formada en Roma antes de su debut en el Mundial de 1934',
        credit: {
          author: 'AFP',
          license: 'Dominio público',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Calcio_Italia_vs_Cecoslovacchia_WC_1934.jpg',
        },
      },
    },
    {
      title: 'El goleador checo',
      image: {
        src: '/facts/italia-1934-federale-102-4.webp',
        width: 1200,
        height: 811,
        alt: 'Retrato en blanco y negro del delantero checoslovaco Oldřich Nejedlý',
        credit: {
          author: 'Agence Rol',
          license: 'Dominio público',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Nejedly_(Prague)_(joueur_de_football)_-_btv1b53294303d.jpg',
        },
      },
    },
  ],
  'francia-1938-allen': [
    {
      title: 'Doce años sin Copa',
      image: {
        src: '/facts/francia-1938-allen-0.webp',
        width: 1200,
        height: 811,
        alt: 'Jugadores de Italia celebran en la cancha tras ganar la final de 1938 ante Hungría',
        credit: {
          author: 'autor desconocido',
          license: 'Dominio público',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Italy_v_Hungary_WC_1938_(2).jpg',
        },
      },
    },
    {
      title: 'El hombre de la chilena',
      image: {
        src: '/facts/francia-1938-allen-1.webp',
        width: 1200,
        height: 811,
        alt: 'Jugada del Brasil-Polonia del Mundial de 1938, el partido en que brilló Leônidas da Silva',
        credit: {
          author: 'autor desconocido',
          license: 'Dominio público',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Brazil_v_Poland_WC_1938_(3).jpg',
        },
      },
    },
    {
      title: 'Primer equipo asiático',
      image: {
        src: '/facts/francia-1938-allen-2.webp',
        width: 800,
        height: 541,
        alt: 'La delegación de las Indias Orientales Neerlandesas en el Mundial de 1938',
        credit: {
          author: 'autor desconocido',
          license: 'Dominio público',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Dutch_East_Indies_1938_World_Cup_Squad.jpg',
        },
      },
    },
    {
      title: 'Dos veces campeón',
      image: {
        src: '/facts/francia-1938-allen-3.webp',
        width: 1200,
        height: 811,
        alt: 'Vittorio Pozzo, de traje, junto a sus jugadores antes de la prórroga de la final de 1934',
        credit: {
          author: 'autor desconocido',
          license: 'Dominio público',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:1934_FIFA_World_Cup_Final_-_Italy_v_Czechoslovakia_-_Pozzo,_Monzeglio,_Bertolini,_Combi,_Monti_and_Carcano.jpg',
        },
      },
    },
    {
      title: 'La Copa escondida',
      image: {
        src: '/facts/francia-1938-allen-4.webp',
        width: 1200,
        height: 811,
        alt: 'Réplica dorada de la Copa Jules Rimet en una vitrina del Museo Nacional del Fútbol de Inglaterra',
        credit: {
          author: 'autor desconocido',
          license: 'Dominio público',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Jules_Rimet_trophy_replica.jpg',
        },
      },
    },
  ],
  'brasil-1950-duplo-t': [
    {
      title: 'Adiós al cordón',
      image: {
        src: '/facts/brasil-1950-duplo-t-0.webp',
        width: 1200,
        height: 811,
        alt: 'Estampilla brasileña del Mundial de 1950 con el estadio Maracaná',
        credit: {
          author: 'Brasil Correio',
          license: 'Dominio público',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Selo_da_Copa_de_1950_Cr_1,20.jpg',
        },
      },
    },
    {
      title: 'Un Mundial sin final',
      image: {
        src: '/facts/brasil-1950-duplo-t-1.webp',
        width: 1024,
        height: 692,
        alt: 'Ghiggia marca el gol de Uruguay ante Brasil en el Maracaná, el partido que decidió el título de 1950',
        credit: {
          author: 'autor desconocido',
          license: 'Dominio público',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Gol_ghiggia_vs_brasil.jpg',
        },
      },
    },
    {
      title: 'El Maracanazo, lleno total',
      image: {
        src: '/facts/brasil-1950-duplo-t-2.webp',
        width: 1200,
        height: 811,
        alt: 'Gol de Friaça ante Uruguay en el Maracaná lleno, en el partido decisivo de 1950',
        credit: {
          author: 'autor desconocido',
          license: 'Dominio público',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Gol_de_Fria%C3%A7a_na_Copa_do_Mundo_de_1950.tif',
        },
      },
    },
    {
      title: 'La gran sorpresa',
      image: {
        src: '/facts/brasil-1950-duplo-t-3.webp',
        width: 1200,
        height: 811,
        alt: 'Jugada frente al arco en el partido Inglaterra-Estados Unidos del Mundial de 1950',
        credit: {
          author: 'autor desconocido',
          license: 'Dominio público',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:England_v_USA_-_1950_FIFA_World_Cup_01.jpg',
        },
      },
    },
    {
      title: 'Ademir, goleador',
      image: {
        src: '/facts/brasil-1950-duplo-t-4.webp',
        width: 945,
        height: 639,
        alt: 'Ilustración de la revista Estadio con Ademir de Menezes, delantero de Brasil, con la camiseta blanca',
        credit: {
          author: 'revista Estadio',
          license: 'Dominio público',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Ademir_de_Menezes,_Estadio,_1950-08-05_(377).jpg',
        },
      },
    },
  ],
  'suiza-1954-swiss-world-champion': [
    {
      title: 'Llegó la televisión',
      image: {
        src: '/facts/suiza-1954-swiss-world-champion-0.webp',
        width: 1200,
        height: 811,
        alt: 'Un televisor de comienzos de los años cincuenta',
        credit: {
          author: 'John Atherton',
          license: 'CC BY-SA 2.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Television_set_from_the_early_1950s.jpg',
        },
      },
    },
    {
      title: 'El 7-5 de Lausana',
      image: {
        src: '/facts/suiza-1954-swiss-world-champion-1.webp',
        width: 1200,
        height: 811,
        alt: 'Vista aérea del Stade Olympique de la Pontaise, en Lausana, donde Austria le ganó 7-5 a Suiza',
        credit: {
          author: 'Werner Friedli',
          license: 'CC BY-SA 4.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:ETH-BIB-Lausanne,_La,_Pontaise,_Stade,_olympique-LBS_H1-016161.tif',
        },
      },
    },
    {
      title: 'El equipo de oro',
      image: {
        src: '/facts/suiza-1954-swiss-world-champion-2.webp',
        width: 1200,
        height: 811,
        alt: 'Tribuna llena y marcador del Hungría 7-1 Inglaterra de 1954, el año del Equipo de Oro',
        credit: {
          author: 'FORTEPAN',
          license: 'CC BY 3.0',
          licenseUrl: 'https://creativecommons.org/licenses/by/3.0',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:1954_Hungary_7%E2%80%931_England,_(association_football_friendly)_Golden_Team.jpg',
        },
      },
    },
    {
      title: 'El Milagro de Berna',
      image: {
        src: '/facts/suiza-1954-swiss-world-champion-3.webp',
        width: 1200,
        height: 811,
        alt: 'Helmut Rahn, a la derecha, disputa el balón en un partido de liga en los Países Bajos',
        credit: {
          author: 'Wim van Rossem / Anefo',
          license: 'CC0',
          licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/deed.en',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:SC_Enschede_tegen_DOS_3-2_Helmuth_Rahn_(rechts)_in_duel_met_Okhuisen_(DOS),_Bestanddeelnr_911-5201.jpg',
        },
      },
    },
    {
      title: 'Once goles de Kocsis',
      image: {
        src: '/facts/suiza-1954-swiss-world-champion-4.webp',
        width: 1200,
        height: 811,
        alt: 'Foto de equipo del «Equipo de Oro» de Hungría en los años 50, con Kocsis y Puskás',
        credit: {
          author: 'Fortepan / Erky-Nagy Tibor',
          license: 'CC BY-SA 3.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Az_Aranycsapat._L%C3%B3r%C3%A1nt_Gyula,_Buz%C3%A1nszky_Jen%C5%91,_Hidegk%C3%BAti_N%C3%A1ndor,_Kocsis_S%C3%A1ndor,_Zakari%C3%A1s_J%C3%B3zsef,_Czibor_Zolt%C3%A1n,_Bozsik_J%C3%B3zsef,_Budai_II_L%C3%A1szl%C3%B3,_guggol-_Lantos_Mih%C3%A1ly,_Pusk%C3%A1s_Ferenc,_Grosics_Gyula._Fortepan_6671.jpg',
        },
      },
    },
  ],
  'suecia-1958-top-star': [
    {
      title: 'Pelé, 17 años',
      image: {
        src: '/facts/suecia-1958-top-star-0.webp',
        width: 1200,
        height: 811,
        alt: 'Pelé marca uno de sus goles en la final del Mundial de 1958 ante Suecia',
        credit: {
          author: 'Scanpix',
          license: 'Dominio público',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Pel%C3%A9_goal_1958_WC_final.jpg',
        },
      },
    },
    {
      title: '13 goles en un Mundial',
      image: {
        src: '/facts/suecia-1958-top-star-1.webp',
        width: 960,
        height: 649,
        alt: 'Just Fontaine (izquierda), dueño del récord de 13 goles en un Mundial, durante una entrevista',
        credit: {
          author: 'Fejinho',
          license: 'CC BY-SA 4.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Anthony_Koura_avec_Just_Fontaine,_meilleur_buteur_de_l%27histoire_de_la_coupe_du_Monde.jpg',
        },
      },
    },
    {
      title: 'Las cuatro británicas',
      image: {
        src: '/facts/suecia-1958-top-star-2.webp',
        width: 1200,
        height: 811,
        alt: 'Israel contra Gales en Ramat Gan en 1958, el repechaje que llevó a Gales al Mundial',
        credit: {
          author: 'Moshe Pridan',
          license: 'Dominio público',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:The_Israeli_team_playing_against_Wales_at_the_Ramat_Gan_stadium,_1958_D448-079.jpg',
        },
      },
    },
    {
      title: 'Pelé y Garrincha',
      image: {
        src: '/facts/suecia-1958-top-star-3.webp',
        width: 1200,
        height: 811,
        alt: 'Portada de la revista El Gráfico con Garrincha y la camiseta amarilla de Brasil',
        credit: {
          author: 'revista El Gráfico',
          license: 'Dominio público',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Garrincha_(Brasil)_-_El_Gr%C3%A1fico_2233.jpg',
        },
      },
    },
    {
      title: 'La Copa en alto',
      image: {
        src: '/facts/suecia-1958-top-star-4.webp',
        width: 1162,
        height: 785,
        alt: 'Vavá, Bellini y Orlando, campeones del mundo en 1958, con la camiseta del Vasco da Gama',
        credit: {
          author: 'autor desconocido',
          license: 'Dominio público',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:VavaBelliniOrlandoVasco.jpg',
        },
      },
    },
  ],
  'chile-1962-crack': [
    {
      title: 'Chile se levantó',
      image: {
        src: '/facts/chile-1962-crack-0.webp',
        width: 1168,
        height: 789,
        alt: 'Casas destruidas en Valdivia tras el terremoto de 1960',
        credit: {
          author: 'Pierre St. Amand',
          license: 'Dominio público',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Valdivia_after_earthquake,_1960.jpg',
        },
      },
    },
    {
      title: 'Seis goleadores',
      image: {
        src: '/facts/chile-1962-crack-1.webp',
        width: 1200,
        height: 811,
        alt: 'Garrincha, uno de los seis goleadores del Mundial de 1962, en un partido de Brasil',
        credit: {
          author: 'autor desconocido',
          license: 'Dominio público',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Garrincha_na_copa_de_1962_(cropped).jpg',
        },
      },
    },
    {
      title: 'El gol olímpico de Coll',
      image: {
        src: '/facts/chile-1962-crack-2.webp',
        width: 1200,
        height: 811,
        alt: 'Vista aérea del estadio Carlos Dittborn de Arica, donde Colombia le empató 4-4 a la Unión Soviética',
        credit: {
          author: 'autor desconocido',
          license: 'Dominio público',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Estadio_Carlos_Dittborn_1962.jpg',
        },
      },
    },
    {
      title: 'Bicampeón sin Pelé',
      image: {
        src: '/facts/chile-1962-crack-3.webp',
        width: 945,
        height: 639,
        alt: 'Portada de la revista Estadio con el capitán de Brasil levantando la Copa Jules Rimet en 1962',
        credit: {
          author: 'revista Estadio',
          license: 'Dominio público',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Brasil_campe%C3%B3n_en_el_Mundial_1962,_Estadio,_1962-07-05_(997).jpg',
        },
      },
    },
    {
      title: 'Chile, tercero',
      image: {
        src: '/facts/chile-1962-crack-4.webp',
        width: 1200,
        height: 811,
        alt: 'Portada de la revista Estadio con Leonel Sánchez, delantero de Chile, con la camiseta roja',
        credit: {
          author: 'revista Estadio',
          license: 'Dominio público',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Leonel_S%C3%A1nchez,_Estadio,_1961-04-27_(935).jpg',
        },
      },
    },
  ],
  'inglaterra-1966-challenge-4-star': [
    {
      title: 'Pickles, el perro héroe',
      image: {
        src: '/facts/inglaterra-1966-challenge-4-star-0.webp',
        width: 1200,
        height: 811,
        alt: 'La Copa Jules Rimet en una vitrina de museo',
        credit: {
          author: 'Abel Lafleur',
          license: 'Dominio público',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Jules_rimet_trophy_at_preston_museum.jpg',
        },
      },
    },
    {
      title: 'Triplete en la final',
      image: {
        src: '/facts/inglaterra-1966-challenge-4-star-1.webp',
        width: 1200,
        height: 811,
        alt: 'Geoff Hurst, autor de tres goles en la final de 1966, en una foto reciente',
        credit: {
          author: 'Keven Law from Los Angeles, USA',
          license: 'CC BY-SA 2.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Geoff_Hurst_(2)_(cropped).jpg',
        },
      },
    },
    {
      title: 'Eusébio, cuatro goles',
      image: {
        src: '/facts/inglaterra-1966-challenge-4-star-2.webp',
        width: 1200,
        height: 811,
        alt: 'Retrato de Eusébio, figura de Portugal en el Mundial de 1966',
        credit: {
          author: 'W. Punt for Anefo',
          license: 'CC BY-SA 3.0 nl',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/nl/deed.en',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Eus%C3%A9bio_1972.jpg',
        },
      },
    },
    {
      title: 'El gol fantasma',
      image: {
        src: '/facts/inglaterra-1966-challenge-4-star-3.webp',
        width: 1200,
        height: 811,
        alt: 'El antiguo estadio de Wembley con las tribunas vacías, antes de su demolición',
        credit: {
          author: 'Geni',
          license: 'CC BY-SA 4.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Old_Wembley_Stadium_empty2rescan.jpg',
        },
      },
    },
    {
      title: 'Moore y la Reina',
      image: {
        src: '/facts/inglaterra-1966-challenge-4-star-4.webp',
        width: 1200,
        height: 811,
        alt: 'Estatua de bronce de Bobby Moore frente al nuevo estadio de Wembley',
        credit: {
          author: 'Steve Fair',
          license: 'CC BY 2.0',
          licenseUrl: 'https://creativecommons.org/licenses/by/2.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Bobby_Moore_statue,_Wembley_(5).jpg',
        },
      },
    },
  ],
  'mexico-1970-telstar': [
    {
      title: 'El balón de siempre',
      image: {
        src: '/facts/mexico-1970-telstar-0.webp',
        width: 1200,
        height: 811,
        alt: 'Un icosaedro truncado junto a un balón de pentágonos negros y hexágonos blancos',
        credit: {
          author: 'Aaron Rotenberg',
          license: 'CC BY-SA 4.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Comparison_of_truncated_icosahedron_and_soccer_ball.png',
        },
      },
    },
    {
      title: 'Llegaron las tarjetas',
      image: {
        src: '/facts/mexico-1970-telstar-1.webp',
        width: 1200,
        height: 811,
        alt: 'Un árbitro muestra la tarjeta amarilla a un jugador',
        credit: {
          author: 'Keiteay',
          license: 'CC BY 4.0',
          licenseUrl: 'https://creativecommons.org/licenses/by/4.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Referee_showing_a_yellow_card.jpg',
        },
      },
    },
    {
      title: 'Jairzinho, en todos',
      image: {
        src: '/facts/mexico-1970-telstar-2.webp',
        width: 960,
        height: 649,
        alt: 'Formación de Brasil en el Mundial de 1970, el equipo de Jairzinho',
        credit: {
          author: 'autor desconocido',
          license: 'Dominio público',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Brazil_1970.JPG',
        },
      },
    },
    {
      title: 'El Mundial en color',
      image: {
        src: '/facts/mexico-1970-telstar-3.webp',
        width: 1200,
        height: 811,
        alt: 'Interior del Estadio Azteca de Ciudad de México lleno de gente',
        credit: {
          author: 'Carlos Valenzuela',
          license: 'CC BY-SA 4.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Estadio_Azteca1706_Intp1.jpg',
        },
      },
    },
    {
      title: 'Tres veces Pelé',
      image: {
        src: '/facts/mexico-1970-telstar-4.webp',
        width: 1200,
        height: 811,
        alt: 'Pelé, en hombros de hinchas y compañeros, celebra el título de 1970',
        credit: {
          author: 'Associated Press',
          license: 'Dominio público',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Pele_celebrating_1970.jpg',
        },
      },
    },
  ],
  'alemania-1974-telstar-durlast': [
    {
      title: 'Penal sin tocar el balón',
      image: {
        src: '/facts/alemania-1974-telstar-durlast-0.webp',
        width: 1200,
        height: 811,
        alt: 'Beckenbauer y Müller levantan la copa tras la final de 1974 ante Países Bajos',
        credit: {
          author: 'Bert Verhoeff / Anefo',
          license: 'CC0',
          licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/deed.en',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Finale_wereldkampioenschap_voetbal_1974_in_Munchen,_West_Duitsland_tegen_Nederla,_Bestanddeelnr_927-3080.jpg',
        },
      },
    },
    {
      title: 'Estreno de la copa',
      image: {
        src: '/facts/alemania-1974-telstar-durlast-1.webp',
        width: 1200,
        height: 811,
        alt: 'El trofeo actual de la Copa del Mundo en una vitrina del Museo del Fútbol de la FIFA',
        credit: {
          author: 'Ank Kumar',
          license: 'CC BY-SA 4.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:FIFA_World_Cup_Trophy_(Ank_Kumar,_Infosys_Limited)_03.jpg',
        },
      },
    },
    {
      title: 'Brillo de poliuretano',
      image: {
        src: '/facts/alemania-1974-telstar-durlast-2.webp',
        width: 960,
        height: 649,
        alt: 'Balón Telstar Durlast del Mundial de 1974 con su cubierta brillante',
        credit: {
          author: 'Chong Fat at Chinese Wikipedia',
          license: 'Dominio público',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:1974_TelstarDurlast.jpg',
        },
      },
    },
    {
      title: 'El giro de Cruyff',
      image: {
        src: '/facts/alemania-1974-telstar-durlast-3.webp',
        width: 1200,
        height: 811,
        alt: 'Johan Cruyff con el balón en el partido Países Bajos-Suecia del Mundial de 1974',
        credit: {
          author: 'Rob Mieremet / Anefo',
          license: 'CC0',
          licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/deed.en',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:WK_74,_Nederland_tegen_Zweden_0-0,_Johan_Cruijff_in_actie,_Bestanddeelnr_927-2680.jpg',
        },
      },
    },
    {
      title: 'El Káiser',
      image: {
        src: '/facts/alemania-1974-telstar-durlast-4.webp',
        width: 1200,
        height: 811,
        alt: 'Franz Beckenbauer, capitán de Alemania Occidental, junto al presidente de la FIFA, Stanley Rous, tras la final de 1974',
        credit: {
          author: 'Bert Verhoeff / Anefo',
          license: 'CC0',
          licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/deed.en',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Finale_wereldkampioenschap_voetbal_1974_in_Munchen,_West_Duitsland_tegen_Nederla,_Franz_Beckenbauer_Stanley_Rous.jpg',
        },
      },
    },
  ],
  'argentina-1978-tango': [
    {
      title: 'Nace el Tango',
      image: {
        src: '/facts/argentina-1978-tango-0.webp',
        width: 1200,
        height: 811,
        alt: 'Balón Tango Durlast del Mundial de 1978 en una vitrina',
        credit: {
          author: 'Zac allan',
          license: 'Dominio público',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Adidas_Tango_Argentina_(River_Plate)_1978_cup_Official_ball.jpg',
        },
      },
    },
    {
      title: 'Kempes, el goleador',
      image: {
        src: '/facts/argentina-1978-tango-1.webp',
        width: 928,
        height: 627,
        alt: 'Mario Kempes conduce el balón ante Países Bajos en la final de 1978',
        credit: {
          author: 'autor desconocido',
          license: 'Dominio público',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Kempes_vs_holanda.jpg',
        },
      },
    },
    {
      title: 'Otra final perdida',
      image: {
        src: '/facts/argentina-1978-tango-2.webp',
        width: 1200,
        height: 811,
        alt: 'Avión con hinchas neerlandeses rumbo a la final de 1978 en Argentina',
        credit: {
          author: 'Hans Peters for Anefo',
          license: 'CC0',
          licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/deed.en',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Extra_vlucht_supporters_naar_WK_finale_in_Argentinie_vanaf_Schiphol_met_sticker,_Bestanddeelnr_929-7858.jpg',
        },
      },
    },
    {
      title: 'Campeón en casa',
      image: {
        src: '/facts/argentina-1978-tango-3.webp',
        width: 1200,
        height: 811,
        alt: 'Panorámica nocturna del estadio Monumental de River Plate, en Buenos Aires, lleno',
        credit: {
          author: 'Innoverdrive',
          license: 'CC BY-SA 4.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:River_Plate_FC_Monumental_Stadium_panorama.jpg',
        },
      },
    },
    {
      title: 'A centímetros',
      image: {
        src: '/facts/argentina-1978-tango-4.webp',
        width: 1200,
        height: 811,
        alt: 'Retrato de Rob Rensenbrink, delantero de Países Bajos',
        credit: {
          author: 'Hans Peters / Anefo',
          license: 'CC0',
          licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/deed.en',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Rob_Rensenbrink_(1978).jpg',
        },
      },
    },
  ],
  'espana-1982-tango-espana': [
    {
      title: 'El último de cuero',
      image: {
        src: '/facts/espana-1982-tango-espana-0.webp',
        width: 960,
        height: 649,
        alt: 'Balón Tango España, el último de cuero natural en un Mundial',
        credit: {
          author: 'Chong Fat at Chinese Wikipedia',
          license: 'Dominio público',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:1982_TangoEspana.jpg',
        },
      },
    },
    {
      title: '24 selecciones',
      image: {
        src: '/facts/espana-1982-tango-espana-1.webp',
        width: 960,
        height: 649,
        alt: 'Autoridades en el palco durante la inauguración del Mundial de 1982',
        credit: {
          author: 'Agencia EFE / Diario Región',
          license: 'CC BY 4.0',
          licenseUrl: 'https://creativecommons.org/licenses/by/4.0',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Opening_1982_FIFA_World_Cup_-_Diario_Regi%C3%B3n_01.jpg',
        },
      },
    },
    {
      title: 'Rossi contra Brasil',
      image: {
        src: '/facts/espana-1982-tango-espana-2.webp',
        width: 865,
        height: 584,
        alt: 'Paolo Rossi celebra con la camiseta de Italia en el Mundial de 1982',
        credit: {
          author: 'autor desconocido',
          license: 'Dominio público',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Paolo_Rossi_at_the_1982_FIFA_World_Cup.jpg',
        },
      },
    },
    {
      title: 'Campeón a los 40',
      image: {
        src: '/facts/espana-1982-tango-espana-3.webp',
        width: 1200,
        height: 811,
        alt: 'Retrato en blanco y negro de Dino Zoff, arquero y capitán de Italia, de abrigo y corbata',
        credit: {
          author: 'Eric Koch / Anefo',
          license: 'CC BY-SA 3.0 nl',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/nl/deed.en',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Dino_Zoff,_1970.jpg',
        },
      },
    },
    {
      title: 'Final en el Bernabéu',
      image: {
        src: '/facts/espana-1982-tango-espana-4.webp',
        width: 1200,
        height: 811,
        alt: 'Interior del estadio Santiago Bernabéu de Madrid iluminado durante un partido',
        credit: {
          author: 'David Cornejo',
          license: 'CC BY-SA 2.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Estadio_Santiago_Bernab%C3%A9u_03.jpg',
        },
      },
    },
  ],
  'mexico-1986-azteca': [
    {
      title: 'Todo sintético',
      image: {
        src: '/facts/mexico-1986-azteca-0.webp',
        width: 1200,
        height: 811,
        alt: 'Balón Azteca del Mundial de 1986 en una vitrina',
        credit: {
          author: 'Zac allan',
          license: 'Dominio público',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Adidas_Azteca_Mexico_1986_Official_ball.jpg',
        },
      },
    },
    {
      title: 'El Gol del Siglo',
      image: {
        src: '/facts/mexico-1986-azteca-1.webp',
        width: 1200,
        height: 811,
        alt: 'Maradona elude al arquero Peter Shilton en el gol a Inglaterra de 1986',
        credit: {
          author: 'Dani Yako',
          license: 'Dominio público',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Maradona_scoring_england_1986.jpg',
        },
      },
    },
    {
      title: 'México, dos veces',
      image: {
        src: '/facts/mexico-1986-azteca-2.webp',
        width: 960,
        height: 649,
        alt: 'Bailarines en la ceremonia inaugural del Mundial de 1986 en el estadio Azteca',
        credit: {
          author: 'autor desconocido',
          license: 'Dominio público',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Mexico_1986_ceremonia_inaugural.jpg',
        },
      },
    },
    {
      title: 'El gol del título',
      image: {
        src: '/facts/mexico-1986-azteca-3.webp',
        width: 1140,
        height: 770,
        alt: 'Jorge Burruchaga define frente al arquero alemán en la final del Mundial de 1986',
        credit: {
          author: 'autor desconocido',
          license: 'Dominio público',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Burruchaga_goal_germany.jpg',
        },
      },
    },
    {
      title: 'Lineker, goleador',
      image: {
        src: '/facts/mexico-1986-azteca-4.webp',
        width: 884,
        height: 597,
        alt: 'Retrato de Gary Lineker, exdelantero de Inglaterra, sonriente',
        credit: {
          author: 'Liton Ali',
          license: 'CC BY 2.0',
          licenseUrl: 'https://creativecommons.org/licenses/by/2.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Gary_Lineker_(cropped).jpg',
        },
      },
    },
  ],
  'italia-1990-etrusco-unico': [
    {
      title: 'El Mundial de menos goles',
      image: {
        src: '/facts/italia-1990-etrusco-unico-0.webp',
        width: 960,
        height: 649,
        alt: 'Balón Etrusco Unico del Mundial de 1990 sobre su base',
        credit: {
          author: 'warrenski',
          license: 'CC BY-SA 2.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Etrusco_Unico_1990_Fifa_World_Cup_Italy_Official_Match_Ball.jpg',
        },
      },
    },
    {
      title: 'El gol de Rincón',
      image: {
        src: '/facts/italia-1990-etrusco-unico-1.webp',
        width: 960,
        height: 649,
        alt: 'Freddy Rincón, autor del gol de Colombia ante Alemania en 1990, en un estadio',
        credit: {
          author: 'El Gato Arce Arce',
          license: 'CC BY 3.0',
          licenseUrl: 'https://creativecommons.org/licenses/by/3.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Freddy_Rincon.jpg',
        },
      },
    },
    {
      title: 'Milla, a los 38',
      image: {
        src: '/facts/italia-1990-etrusco-unico-2.webp',
        width: 960,
        height: 649,
        alt: 'Roger Milla sonríe, años después de su Mundial de 1990 con Camerún',
        credit: {
          author: 'Jmex60',
          license: 'CC BY-SA 3.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Milla2008cropped.jpg',
        },
      },
    },
    {
      title: 'Las noches de Totò',
      image: {
        src: '/facts/italia-1990-etrusco-unico-3.webp',
        width: 1200,
        height: 811,
        alt: 'Camiseta azul de la selección italiana que usó Schillaci en 1990, en una vitrina del Museo del Fútbol de Florencia',
        credit: {
          author: 'Sailko',
          license: 'CC BY 3.0',
          licenseUrl: 'https://creativecommons.org/licenses/by/3.0',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Maglia_di_toto_schillaci_indossata_in_italia-svizzera_il_31-03-1990,_01.JPG',
        },
      },
    },
    {
      title: 'Penal en Roma',
      image: {
        src: '/facts/italia-1990-etrusco-unico-4.webp',
        width: 1200,
        height: 811,
        alt: 'Interior del Estadio Olímpico de Roma iluminado, con la cancha y sus tribunas',
        credit: {
          author: 'Alexdevil',
          license: 'CC BY-SA 3.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Stadio_Olimpico_Roma.jpg',
        },
      },
    },
  ],
  'estados-unidos-1994-questra': [
    {
      title: 'Final por penales',
      image: {
        src: '/facts/estados-unidos-1994-questra-0.webp',
        width: 1200,
        height: 811,
        alt: 'El estadio Rose Bowl de Pasadena, sede de la final de 1994',
        credit: {
          author: 'Positive Image Photographic Services (HABS)',
          license: 'Dominio público',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:EXTERIOR_OVERALL_GRANDSTAND_AND_FIELD_VIEW,_FACING_WEST._-_Rose_Bowl_Stadium,_1001_Rose_Bowl_Drive,_Pasadena,_Los_Angeles_County,_CA_HABS_CAL,19-PASA,14-14.tif',
        },
      },
    },
    {
      title: 'Salenko, cinco goles',
      image: {
        src: '/facts/estados-unidos-1994-questra-1.webp',
        width: 789,
        height: 533,
        alt: 'Oleg Salenko, autor de cinco goles en un partido ante Camerún en 1994',
        credit: {
          author: 'Oleg Dubyna (doa.in.ua)',
          license: 'CC BY-SA 3.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:O.Salenko.JPG',
        },
      },
    },
    {
      title: 'Estadios llenos',
      image: {
        src: '/facts/estados-unidos-1994-questra-2.webp',
        width: 937,
        height: 633,
        alt: 'Hinchas en la tribuna de un partido del Mundial de 1994 en Estados Unidos',
        credit: {
          author: 'Wasted Time R',
          license: 'CC BY-SA 3.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:WorldCup1994GiantsStadiumQF.jpg',
        },
      },
    },
    {
      title: 'Romário, el mejor',
      image: {
        src: '/facts/estados-unidos-1994-questra-3.webp',
        width: 1200,
        height: 811,
        alt: 'Romário, con la camiseta amarilla de Brasil, saluda a los hinchas desde la tribuna',
        credit: {
          author: 'Bryan Berlin',
          license: 'CC BY-SA 4.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Rom%C3%A1rio_Brazil_V_Morocco_13_June_2026-28.jpg',
        },
      },
    },
    {
      title: 'Final en el Rose Bowl',
      image: {
        src: '/facts/estados-unidos-1994-questra-4.webp',
        width: 1200,
        height: 811,
        alt: 'Vista aérea del estadio Rose Bowl de Pasadena, rodeado de árboles',
        credit: {
          author: 'Ted Eytan',
          license: 'CC BY-SA 2.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:2018.06.17_Over_the_Rose_Bowl,_Pasadena,_CA_USA_0046_(42855686701).jpg',
        },
      },
    },
  ],
  'francia-1998-tricolore': [
    {
      title: 'El último Tango',
      image: {
        src: '/facts/francia-1998-tricolore-0.webp',
        width: 960,
        height: 649,
        alt: 'Balón Tricolore del Mundial de 1998',
        credit: {
          author: '2010 World Cup - Shine 2010 from Johannesburg, South Africa',
          license: 'CC BY 2.0',
          licenseUrl: 'https://creativecommons.org/licenses/by/2.0',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:1998_-_Tricolore_(France)_(4170715889).jpg',
        },
      },
    },
    {
      title: 'Llegan las 32',
      image: {
        src: '/facts/francia-1998-tricolore-1.webp',
        width: 960,
        height: 649,
        alt: 'Hinchas con banderas en un estadio durante el Mundial de 1998 en Francia',
        credit: {
          author: 'Dddeco',
          license: 'CC BY-SA 3.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:98France_14juin.JPG',
        },
      },
    },
    {
      title: 'Zidane, de cabeza',
      image: {
        src: '/facts/francia-1998-tricolore-2.webp',
        width: 960,
        height: 649,
        alt: 'Retrato de Zinedine Zidane, autor de dos goles de cabeza en la final de 1998',
        credit: {
          author: 'Raphaël Labbé (derivada de Memorino)',
          license: 'CC BY-SA 2.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Zinedine_Zidane_2008-2.jpg',
        },
      },
    },
    {
      title: 'Croacia debutante',
      image: {
        src: '/facts/francia-1998-tricolore-3.webp',
        width: 1200,
        height: 811,
        alt: 'Davor Šuker, a la derecha, de traje en un acto oficial',
        credit: {
          author: 'Zureks',
          license: 'CC BY-SA 3.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Davor_%C5%A0uker.jpg',
        },
      },
    },
    {
      title: 'Un estadio para la final',
      image: {
        src: '/facts/francia-1998-tricolore-4.webp',
        width: 1200,
        height: 811,
        alt: 'Interior del Stade de France lleno durante un partido nocturno',
        credit: {
          author: 'Darthvadrouw',
          license: 'CC BY-SA 4.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:StadeFranceNationsLeague2018.jpg',
        },
      },
    },
  ],
  'corea-japon-2002-fevernova': [
    {
      title: 'Primero en Asia',
      image: {
        src: '/facts/corea-japon-2002-fevernova-0.webp',
        width: 1200,
        height: 811,
        alt: 'Multitud vestida de rojo en la plaza de Seúl durante el Mundial de 2002',
        credit: {
          author: 'ijs',
          license: 'CC0',
          licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/deed.en',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Seoul_Plaza_2002_FIFA_World_Cup.jpg',
        },
      },
    },
    {
      title: 'Ronaldo, ocho goles',
      image: {
        src: '/facts/corea-japon-2002-fevernova-1.webp',
        width: 1200,
        height: 811,
        alt: 'Placa con las huellas de los pies de Ronaldo Nazário',
        credit: {
          author: 'Rjcastillo',
          license: 'CC BY-SA 4.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Placa_Huellas_de_Ronaldo_Naz%C3%A1rio_A74277020241123.jpg',
        },
      },
    },
    {
      title: 'Semifinalistas sorpresa',
      image: {
        src: '/facts/corea-japon-2002-fevernova-2.webp',
        width: 1200,
        height: 811,
        alt: 'Estadio de Daegu, donde Corea del Sur y Turquía jugaron por el tercer puesto en 2002',
        credit: {
          author: 'Av3037',
          license: 'CC BY-SA 3.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Daegu_Stadium.JPG',
        },
      },
    },
    {
      title: 'Tres finales seguidas',
      image: {
        src: '/facts/corea-japon-2002-fevernova-3.webp',
        width: 1200,
        height: 811,
        alt: 'Cafu, excapitán de Brasil, habla por un micrófono',
        credit: {
          author: 'Valter Campanato / Agência Brasil',
          license: 'CC BY 3.0 br',
          licenseUrl: 'https://creativecommons.org/licenses/by/3.0/br/deed.en',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Exposi%C3%A7%C3%A3o_Brasil,_um_pa%C3%ADs,_um_mundo_-_Cafu.jpg',
        },
      },
    },
    {
      title: 'Un arquero, Balón de Oro',
      image: {
        src: '/facts/corea-japon-2002-fevernova-4.webp',
        width: 1184,
        height: 800,
        alt: 'Oliver Kahn saluda a la tribuna en su partido de despedida con el Bayern de Múnich',
        credit: {
          author: 'gowestphoto',
          license: 'CC BY 2.0',
          licenseUrl: 'https://creativecommons.org/licenses/by/2.0',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Oliver_Kahn_of_Munich,_September_2,_2008.jpg',
        },
      },
    },
  ],
  'alemania-2006-teamgeist': [
    {
      title: 'De 32 a 14 paneles',
      image: {
        src: '/facts/alemania-2006-teamgeist-0.webp',
        width: 960,
        height: 649,
        alt: 'Réplica del balón +Teamgeist del Mundial de 2006, de solo 14 paneles',
        credit: {
          author: 'PeepP',
          license: 'CC BY 2.5',
          licenseUrl: 'https://creativecommons.org/licenses/by/2.5',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Teamgeist_replica.jpg',
        },
      },
    },
    {
      title: 'Un balón dorado',
      image: {
        src: '/facts/alemania-2006-teamgeist-1.webp',
        width: 960,
        height: 649,
        alt: 'Balón +Teamgeist Berlin, la edición dorada de la final de 2006, sobre el césped',
        credit: {
          author: 'Kumpiland',
          license: 'Dominio público',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Adidas_Teamgeist_Berlin_gold.JPG',
        },
      },
    },
    {
      title: 'Klose, el récord',
      image: {
        src: '/facts/alemania-2006-teamgeist-2.webp',
        width: 960,
        height: 649,
        alt: 'Miroslav Klose controla el balón con la camiseta de Alemania',
        credit: {
          author: 'Danilo Borges / Portal da Copa',
          license: 'CC BY 3.0',
          licenseUrl: 'https://creativecommons.org/licenses/by/3.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Miroslav_Klose_2014.jpg',
        },
      },
    },
    {
      title: 'Final en Berlín',
      image: {
        src: '/facts/alemania-2006-teamgeist-3.webp',
        width: 1200,
        height: 811,
        alt: 'Interior del Estadio Olímpico de Berlín visto desde la puerta del maratón, con el pebetero',
        credit: {
          author: 'Jan Künzel',
          license: 'CC BY-SA 4.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Olympiastadion_Berlin_Innenansicht.jpg',
        },
      },
    },
    {
      title: 'Cannavaro',
      image: {
        src: '/facts/alemania-2006-teamgeist-4.webp',
        width: 757,
        height: 512,
        alt: 'Fabio Cannavaro, de espaldas, con la camiseta azul de Italia en la final de 2006',
        credit: {
          author: 'David Ruddell',
          license: 'CC BY 2.0',
          licenseUrl: 'https://creativecommons.org/licenses/by/2.0',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Fabio_Cannavaro_in_world_cup_2006.jpg',
        },
      },
    },
  ],
  'sudafrica-2010-jabulani': [
    {
      title: 'Primero en África',
      image: {
        src: '/facts/sudafrica-2010-jabulani-0.webp',
        width: 1200,
        height: 811,
        alt: 'Luces sobre el estadio Soccer City de Johannesburgo en la clausura del Mundial de 2010',
        credit: {
          author: '2010 World Cup - Shine 2010',
          license: 'CC BY 2.0',
          licenseUrl: 'https://creativecommons.org/licenses/by/2.0',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Soccer_City_final_match_closing_ceremony.jpg',
        },
      },
    },
    {
      title: "El dorado Jo'bulani",
      image: {
        src: '/facts/sudafrica-2010-jabulani-1.webp',
        width: 960,
        height: 649,
        alt: "Balón Jo'bulani, la versión dorada de la final de 2010",
        credit: {
          author: 'warrenski',
          license: 'CC BY-SA 2.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Jo%27bulani.jpg',
        },
      },
    },
    {
      title: 'Textura con surcos',
      image: {
        src: '/facts/sudafrica-2010-jabulani-2.webp',
        width: 1200,
        height: 811,
        alt: 'Estantería con balones Jabulani del Mundial de 2010 en una tienda',
        credit: {
          author: 'BrokenSphere',
          license: 'CC BY-SA 3.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Various_Adidas_2010_World_Cup_balls.JPG',
        },
      },
    },
    {
      title: 'El gol de Iniesta',
      image: {
        src: '/facts/sudafrica-2010-jabulani-3.webp',
        width: 1200,
        height: 811,
        alt: 'Andrés Iniesta, con la camiseta roja de España, conduce el balón ante el chileno Gary Medel',
        credit: {
          author: 'Clément Bucco-Lechat',
          license: 'CC BY-SA 3.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Spain_-_Chile_-_10-09-2013_-_Geneva_-_Gary_Medel_and_Andres_Iniesta.jpg',
        },
      },
    },
    {
      title: 'El sonido del Mundial',
      image: {
        src: '/facts/sudafrica-2010-jabulani-4.webp',
        width: 1200,
        height: 811,
        alt: 'Hinchas de Bélgica en la calle, uno de ellos soplando una vuvuzela roja',
        credit: {
          author: 'Jamain',
          license: 'CC BY-SA 4.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Football_(soccer)_supporter_J3b.jpg',
        },
      },
    },
  ],
  'brasil-2014-brazuca': [
    {
      title: 'James, goleador',
      image: {
        src: '/facts/brasil-2014-brazuca-0.webp',
        width: 1200,
        height: 811,
        alt: 'James Rodríguez celebra con la camiseta de Colombia en el Mundial de 2014',
        credit: {
          author: 'Copa2014.gov.br',
          license: 'CC BY 3.0 br',
          licenseUrl: 'https://creativecommons.org/licenses/by/3.0/br/deed.en',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:James_Rodr%C3%ADguez.jpg',
        },
      },
    },
    {
      title: 'La volea del Maracaná',
      image: {
        src: '/facts/brasil-2014-brazuca-1.webp',
        width: 1200,
        height: 811,
        alt: 'Colombia y Uruguay en el Maracaná, en los octavos de final de 2014',
        credit: {
          author: 'Chensiyuan',
          license: 'CC BY-SA 4.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:1_James_Rodr%C3%ADguez.jpg',
        },
      },
    },
    {
      title: 'Brazuca Final Rio',
      image: {
        src: '/facts/brasil-2014-brazuca-2.webp',
        width: 1200,
        height: 811,
        alt: 'Messi patea el balón Brazuca Final Rio en la final de 2014',
        credit: {
          author: 'Agência Brasil',
          license: 'CC BY 3.0 br',
          licenseUrl: 'https://creativecommons.org/licenses/by/3.0/br/deed.en',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Germany_and_Argentina_face_off_in_the_final_of_the_World_Cup_2014_04.jpg',
        },
      },
    },
    {
      title: 'El 7-1',
      image: {
        src: '/facts/brasil-2014-brazuca-3.webp',
        width: 1200,
        height: 811,
        alt: 'Vista aérea del estadio Mineirão de Belo Horizonte',
        credit: {
          author: 'Rodrigo Lima / Portal da Copa',
          license: 'CC BY 2.0',
          licenseUrl: 'https://creativecommons.org/licenses/by/2.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Mineir%C3%A3o_A%C3%A9rea.jpg',
        },
      },
    },
    {
      title: 'Götze en la prórroga',
      image: {
        src: '/facts/brasil-2014-brazuca-4.webp',
        width: 1200,
        height: 811,
        alt: 'Mario Götze con la camiseta blanca de Alemania',
        credit: {
          author: 'Steindy',
          license: 'CC BY-SA 3.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Mario_G%C3%B6tze,_Germany_national_football_team_(05).jpg',
        },
      },
    },
  ],
  'rusia-2018-telstar-18': [
    {
      title: 'Un balón con chip',
      image: {
        src: '/facts/rusia-2018-telstar-18-0.webp',
        width: 916,
        height: 619,
        alt: 'Balón Telstar 18 del Mundial de 2018 sobre el césped',
        credit: {
          author: 'Кирилл Венедиктов',
          license: 'CC BY-SA 3.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Adidas_Telstar_18.jpg',
        },
      },
    },
    {
      title: 'Llega el VAR',
      image: {
        src: '/facts/rusia-2018-telstar-18-1.webp',
        width: 960,
        height: 649,
        alt: 'Pantalla de revisión del VAR junto a la cancha en el Mundial de 2018',
        credit: {
          author: 'Артем Гусев',
          license: 'CC BY-SA 3.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Video_assistant_referee_in_Russia.jpg',
        },
      },
    },
    {
      title: 'Mbappé, 19 años',
      image: {
        src: '/facts/rusia-2018-telstar-18-2.webp',
        width: 800,
        height: 541,
        alt: 'Kylian Mbappé celebra en la cancha durante la final de 2018',
        credit: {
          author: 'Meghdad Madadi',
          license: 'CC BY 4.0',
          licenseUrl: 'https://creativecommons.org/licenses/by/4.0',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:FIFA_World_Cup_2018_Final_43_Tasnim.jpg',
        },
      },
    },
    {
      title: 'Modrić, el mejor',
      image: {
        src: '/facts/rusia-2018-telstar-18-3.webp',
        width: 1200,
        height: 811,
        alt: 'Luka Modrić y Kylian Mbappé posan con los premios al mejor jugador y al mejor jugador joven de Rusia 2018',
        credit: {
          author: 'Эдгар Брещанов',
          license: 'CC BY-SA 4.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Kylian_Mbapp%C3%A9_and_Luka_Modri%C4%87_receive_the_award_for_the_best_young_player_and_best_player_in_the_2018_World_Cup_respectively.jpg',
        },
      },
    },
    {
      title: 'Final en Luzhniki',
      image: {
        src: '/facts/rusia-2018-telstar-18-4.webp',
        width: 1200,
        height: 811,
        alt: 'El estadio Luzhniki de Moscú visto desde lo alto, rodeado de árboles',
        credit: {
          author: 'Vyacheslav Argenberg',
          license: 'CC BY 4.0',
          licenseUrl: 'https://creativecommons.org/licenses/by/4.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Luzhniki_Stadium,_Moscow,_Russia.jpg',
        },
      },
    },
  ],
  'catar-2022-al-rihla': [
    {
      title: 'Un sensor adentro',
      image: {
        src: '/facts/catar-2022-al-rihla-0.webp',
        width: 1200,
        height: 811,
        alt: 'Balón Al Rihla del Mundial de 2022',
        credit: {
          author: 'HyperionLEO',
          license: 'CC BY-SA 4.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Al-Rihla_(cropped).jpg',
        },
      },
    },
    {
      title: 'Mundial en diciembre',
      image: {
        src: '/facts/catar-2022-al-rihla-1.webp',
        width: 1200,
        height: 811,
        alt: 'Vista aérea del estadio de Lusail, sede de la final de 2022',
        credit: {
          author: 'Djawed_vlog',
          license: 'CC BY 3.0',
          licenseUrl: 'https://creativecommons.org/licenses/by/3.0',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Aerial_view_of_Lusail_Stadium_during_the_daytime.png',
        },
      },
    },
    {
      title: 'Triplete sin copa',
      image: {
        src: '/facts/catar-2022-al-rihla-2.webp',
        width: 799,
        height: 540,
        alt: 'Jugadores de Argentina corren a celebrar el título tras la tanda de penales de la final de 2022',
        credit: {
          author: 'Sebas',
          license: 'CC BY 3.0',
          licenseUrl: 'https://creativecommons.org/licenses/by/3.0',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Argentina_3-3_Francia_-_Copa_Mundial_2022_-_Celebraci%C3%B3n_de_victoria.jpg',
        },
      },
    },
    {
      title: 'Messi, campeón',
      image: {
        src: '/facts/catar-2022-al-rihla-3.webp',
        width: 1200,
        height: 811,
        alt: 'Lionel Messi con la camiseta de Argentina y el brazalete de capitán en Catar 2022',
        credit: {
          author: 'Hossein Zohrevand',
          license: 'CC BY 4.0',
          licenseUrl: 'https://creativecommons.org/licenses/by/4.0',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Lionel-Messi-Argentina-2022-FIFA-World-Cup_sharpness.jpg',
        },
      },
    },
    {
      title: 'El Dibu en los penales',
      image: {
        src: '/facts/catar-2022-al-rihla-4.webp',
        width: 1200,
        height: 811,
        alt: 'Emiliano Martínez, arquero de Argentina, de espaldas con el número 23',
        credit: {
          author: 'Bryan Berlin',
          license: 'CC BY-SA 4.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Emiliano_Martinez_Argentina_v_Egypt_7_July_2026-120.jpg',
        },
      },
    },
  ],
  'norteamerica-2026-trionda': [
    {
      title: 'Tres países, 48 equipos',
      image: {
        src: '/facts/norteamerica-2026-trionda-0.webp',
        width: 1200,
        height: 811,
        alt: "Estadio Levi's lleno en un partido del Mundial de 2026",
        credit: {
          author: 'Kaisersauce1',
          license: 'CC BY 4.0',
          licenseUrl: 'https://creativecommons.org/licenses/by/4.0',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Levi%27s_Stadium_2026_FIFA_World_Cup_Australia_v._Paraguay.jpg',
        },
      },
    },
    {
      title: 'Solo cuatro paneles',
      image: {
        src: '/facts/norteamerica-2026-trionda-1.webp',
        width: 1200,
        height: 811,
        alt: 'Balón Trionda del Mundial de 2026',
        credit: {
          author: 'OhanaUnited',
          license: 'CC BY-SA 4.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Adidas_Trionda_ball.jpg',
        },
      },
    },
    {
      title: 'Mbappé, dos Botas',
      image: {
        src: '/facts/norteamerica-2026-trionda-2.webp',
        width: 1200,
        height: 811,
        alt: 'Kylian Mbappé corre a celebrar un gol con Francia en el Mundial de 2026',
        credit: {
          author: 'Bryan Berlin',
          license: 'CC BY-SA 4.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Kylian_Mbappe_France_v_Sweden_6.30.26-212.jpg',
        },
      },
    },
    {
      title: 'Tres Mundiales en México',
      image: {
        src: '/facts/norteamerica-2026-trionda-3.webp',
        width: 1200,
        height: 811,
        alt: 'Vista aérea nocturna del estadio Azteca iluminado',
        credit: {
          author: 'ProtoplasmaKid',
          license: 'CC BY 4.0',
          licenseUrl: 'https://creativecommons.org/licenses/by/4.0',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Vista_a%C3%A9rea_nocturna_del_Estadio_Azteca.jpg',
        },
      },
    },
    {
      title: 'Final en Nueva Jersey',
      image: {
        src: '/facts/norteamerica-2026-trionda-4.webp',
        width: 1200,
        height: 811,
        alt: 'Entrada del MetLife Stadium de Nueva Jersey bajo un cielo azul',
        credit: {
          author: 'Kenneth C. Zirkel',
          license: 'CC BY-SA 4.0',
          licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:MetLife_Stadium,_East_Rutherford_New_Jersey.jpg',
        },
      },
    },
  ],
};
