// `astro/zod` : même instance de Zod que celle utilisée par les collections Astro.
import { LIENS_MENU } from './menu';
import { z } from 'astro/zod';

/** Format HH:MM, 00:00 à 23:59 (réutilisable, p. ex. par la config du CMS). */
export const HEURE_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Format AAAA-MM-JJ. */
export const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Date stricte, sortie : Date (minuit UTC du jour).
 * Accepte un Date valide (le chargeur glob d'Astro convertit `date: 2026-10-10`
 * non quoté en Date) ou une chaîne AAAA-MM-JJ sans débordement (2026-02-30 rejeté).
 */
export const dateSchema = z
  .union([z.date(), z.string().regex(DATE_REGEX)])
  .transform((v, ctx) => {
    const d = typeof v === 'string' ? new Date(`${v}T00:00:00.000Z`) : v;
    const invalid =
      Number.isNaN(d.getTime()) || (typeof v === 'string' && d.toISOString().slice(0, 10) !== v);
    if (invalid) {
      ctx.addIssue({ code: 'custom', message: 'Date invalide (AAAA-MM-JJ attendu)' });
      return z.NEVER;
    }
    return d;
  });

export const rendezvousSchema = z.object({
  date: dateSchema,
  heure: z.string().regex(HEURE_REGEX),
  /** Facultatif : absent ou vide, la séance a lieu au lieu habituel (réglages « Lieu de la pratique »). */
  lieu: z.string().optional(),
  /** Coché le jour même : la séance a lieu à l'autre lieu (par mauvais temps) des réglages « Lieu de la pratique ». */
  repli: z.boolean().default(false),
  remarque: z.string().optional(),
  annule: z.boolean().default(false),
});

export type Rendezvous = z.infer<typeof rendezvousSchema>;

/** Une photo d'actualité : fichier (chemin relatif au .md) et légende facultative, qui sert de texte alternatif. */
export const photoSchema = z.object({
  image: z.string(),
  legende: z.string().max(120).optional(),
});

export const actualiteSchema = z.object({
  titre: z.string().max(90),
  date: dateSchema,
  photos: z.array(photoSchema).max(12).optional(),
});

export const pageSchema = z.object({
  titre: z.string(),
  /** Phrase d'accroche sous le titre (seulement la page « Activités proposées »). */
  accroche: z.string().max(200).optional(),
});

/** Icônes disponibles pour les bienfaits de l'accueil (composants Icon*.astro). */
export const ICONES_BIENFAIT = ['souffle', 'lotus', 'silhouette', 'yinyang'] as const;

/** Textes de la page d'accueil (src/content/reglages/accueil.md). */
export const accueilSchema = z.object({
  accroche: z.string().min(1).max(60),
  titre: z.string().min(1).max(40),
  sousTitre: z.string().min(1).max(60),
  devise: z.string().min(1).max(80),
  infos: z.array(z.string().min(1).max(60)).min(1).max(5),
  bouton: z.string().min(1).max(30),
  bienfaits: z
    .array(
      z.object({
        icone: z.enum(ICONES_BIENFAIT),
        libelle: z.string().min(1).max(60),
      }),
    )
    .min(1)
    .max(6),
  /** Facultatif : photo de l'accueil déposée dans l'administration (src/assets/photos) ; vide, la photo d'origine. */
  photo: z.string().optional(),
});

export type Accueil = z.infer<typeof accueilSchema>;

/** Dessins possibles d'un lieu en plus (« Autres lieux ») ; « aucune » : pas de dessin. */
export const ICONES_LIEU = ['video', 'flocon', 'maison', 'aucune'] as const;

/** Lieu de la pratique (src/content/reglages/lieu.md ; les indications d'accès sont le corps du fichier). */
export const lieuSchema = z.object({
  nom: z.string().min(1).max(120),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  /** Autre lieu, par exemple par mauvais temps : affiché seulement si son nom est rempli. Tout facultatif. */
  autreLieu: z
    .object({
      /** Interrupteur « Afficher sur le site » : décoché, l'encadré est caché mais son texte est gardé. */
      afficher: z.boolean().optional(),
      nom: z.string().trim().max(120).optional(),
      indications: z.string().trim().max(500).optional(),
      latitude: z.number().min(-90).max(90).optional(),
      longitude: z.number().min(-180).max(180).optional(),
    })
    .optional(),
  /**
   * Lieux en plus (par exemple en vidéo par WhatsApp), chacun dans son encadré sous les autres. Tout facultatif : un
   * encadré sans titre ou sans texte n'est pas affiché, et ne bloque jamais la mise en ligne.
   */
  autresLieux: z
    .array(
      z.object({
        /** Interrupteur « Afficher sur le site » : décoché, l'encadré est caché mais son texte est gardé. */
        afficher: z.boolean().optional(),
        titre: z.string().trim().max(100).optional(),
        nom: z.string().trim().max(60).optional(),
        icone: z.enum(ICONES_LIEU).optional(),
        texte: z.string().trim().max(1500).optional(),
        latitude: z.number().min(-90).max(90).optional(),
        longitude: z.number().min(-180).max(180).optional(),
      }),
    )
    .max(4)
    .optional(),
});

export type Lieu = z.infer<typeof lieuSchema>;

/** Code de vérification Google Search Console : seulement la valeur de `content`, pas la balise. */
export const CODE_GOOGLE_REGEX = /^[A-Za-z0-9_-]{20,100}$/;

/** Référencement de l'accueil (src/content/reglages/referencement.md). */
export const referencementSchema = z.object({
  titre: z.string().min(10).max(70),
  description: z.string().min(50).max(170),
  verificationGoogle: z.string().regex(CODE_GOOGLE_REGEX).optional(),
});

export type Referencement = z.infer<typeof referencementSchema>;

/** Adresse d'une page Facebook ou d'un compte Instagram (https, sur le site du réseau, sans espace). */
export const FACEBOOK_REGEX = /^https:\/\/(www\.|m\.)?(facebook|fb)\.com\/[^\s]+$/;
export const INSTAGRAM_REGEX = /^https:\/\/(www\.)?instagram\.com\/[^\s]+$/;

/** Un libellé ou un titre modifiable : sans espaces autour, jamais vide (ni fait seulement d'espaces). */
const texteReglable = (max: number) => z.string().trim().min(1).max(max);

/**
 * Menu du haut et titres des sections de l'accueil (src/content/reglages/menu.md).
 * Les mots et l'ordre des liens changent ; les sections visées sont fixes.
 * Les mots du menu des quatre pages de texte (pratique, offres, qigong, qui) sont FACULTATIFS : absents, le menu reprend
 * le titre de la page (src/content/pages/*.md), de sorte qu'il n'y a qu'un endroit à modifier. Ils servent seulement à
 * avoir un mot de menu plus court que le titre.
 */
export const menuSchema = z.object({
  rdv: texteReglable(30),
  pratique: texteReglable(30).optional(),
  offres: texteReglable(30).optional(),
  qigong: texteReglable(30).optional(),
  qui: texteReglable(30).optional(),
  actualites: texteReglable(30),
  contact: texteReglable(30),
  titreRdv: texteReglable(60),
  titreActualites: texteReglable(60),
  titreContact: texteReglable(60),
  /** Ordre des liens du menu (identifiants de LIENS_MENU) ; absent, l'ordre par défaut. Voir ordreDuMenu. */
  ordre: z.array(z.enum(LIENS_MENU)).optional(),
});

export type Menu = z.infer<typeof menuSchema>;

/** Petit mot manuscrit au-dessus d'un titre de section : facultatif (vide, il n'y en a pas). */
const accentReglable = texteReglable(40).optional();

/**
 * Petits textes du site (src/content/reglages/textes.md) : petits mots au-dessus des titres, textes fixes de la section
 * des rendez-vous, du lieu, du contact, de la page des activités et du pied de page. Restent fixes, hors de ce fichier :
 * la case de consentement et les mentions légales (obligations légales), les messages d'erreur du formulaire et les
 * textes destinés aux lecteurs d'écran.
 */
export const textesSchema = z.object({
  rdv: z.object({
    accent: accentReglable,
    aucuneDate: texteReglable(60),
    prochain: texteReglable(30),
    annule: texteReglable(20),
    lienPratique: texteReglable(60),
    lienLieu: texteReglable(40),
    lienContact: texteReglable(40),
    repli: texteReglable(40),
  }),
  pratique: z.object({
    accent: accentReglable,
    titreLieu: texteReglable(40),
    lienCarte: texteReglable(40),
    titreLieuHabituel: texteReglable(40),
    titreAutreLieu: texteReglable(40),
  }),
  // Groupes faits seulement d'un petit mot facultatif : vides, l'administration les retire du fichier à l'enregistrement.
  qigong: z.object({ accent: accentReglable }).default({}),
  qui: z.object({ accent: accentReglable }).default({}),
  actualites: z.object({ accent: accentReglable }).default({}),
  contact: z.object({
    accent: accentReglable,
    invitation: texteReglable(100),
    reponse: texteReglable(100),
    libelleEmail: texteReglable(30),
    bouton: texteReglable(30),
    merci: texteReglable(150),
  }),
  activites: z.object({
    bouton: texteReglable(30),
    descriptionGoogle: z.string().trim().min(50).max(160),
  }),
  piedDePage: z.object({ signature: texteReglable(60) }),
  // Comptes facultatifs : vides, l'administration les retire du fichier ; aucun lien n'est alors affiché.
  reseaux: z
    .object({
      titre: texteReglable(30),
      facebook: z.string().trim().regex(FACEBOOK_REGEX).optional(),
      instagram: z.string().trim().regex(INSTAGRAM_REGEX).optional(),
    })
    .default({ titre: 'Suivez-moi' }),
});

export type Textes = z.infer<typeof textesSchema>;
