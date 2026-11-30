import { PropertyType } from '@/types/database';

export interface FaqEntry {
  questionFr: string;
  answerFr: string;
  questionEn: string;
  answerEn: string;
}

export interface SeoCategoryConfig {
  slug: string;
  propertyType: PropertyType;
  labelFr: string;
  labelEn: string;
  eyebrowFr: string;
  eyebrowEn: string;
  h1Fr: string;
  h1En: string;
  metaTitleFr: string;
  metaDescriptionFr: string;
  keywordsFr: string[];
  introFr: string;
  introEn: string;
  sectorsFr: string[];
  faqs: FaqEntry[];
}

export const SEO_CATEGORIES: Record<string, SeoCategoryConfig> = {
  'villas-marrakech': {
    slug: 'villas-marrakech',
    propertyType: 'villa',
    labelFr: 'Villas Marrakech',
    labelEn: 'Marrakech Villas',
    eyebrowFr: 'Villas de Prestige • Chrifia, Golf Argan & Palmeraie',
    eyebrowEn: 'Luxury Villas • Chrifia, Golf Argan & Palmeraie',
    h1Fr: 'Villas avec Piscine à Vendre à Marrakech',
    h1En: 'Luxury Villas with Private Pool for Sale in Marrakech',
    metaTitleFr: 'Villa à Vendre Marrakech avec Piscine | Villas Titrées — Nourlina Immobilier',
    metaDescriptionFr:
      'Découvrez nos villas de prestige à vendre à Marrakech (Chrifia, proximité Golf Argan, Palmeraie, Route d’Amizmiz). Biens titrés, piscine privée, visite directe avec Meriem.',
    keywordsFr: [
      'villa a vendre marrakech',
      'villa avec piscine marrakech',
      'achat villa chrifia marrakech',
      'villa golf argan marrakech',
      'villa titree marrakech',
      'immobilier luxe marrakech villa',
    ],
    introFr:
      'Sélection exclusive de villas contemporaines et propriétés familiales avec piscine privative à Marrakech, implantées dans des secteurs résidentiels calmes tels que Chrifia et les abords du Golf Argan. Chaque villa bénéficie d’une vérification complète du Titre Foncier auprès de la Conservation Foncière.',
    introEn:
      'Curated selection of contemporary luxury villas with private pools in quiet Marrakech residential districts including Chrifia and Golf Argan. Every villa undergoes full Land Title (Titre Foncier) verification.',
    sectorsFr: ['Chrifia / Golf Argan', 'Route d’Amizmiz', 'La Palmeraie', 'Route de l’Ourika'],
    faqs: [
      {
        questionFr: 'Les villas proposées à Chrifia et Marrakech disposent-elles d’un Titre Foncier ?',
        answerFr:
          'Oui. Nourlina Immobilier audite systématiquement la situation juridique de chaque villa à la Conservation Foncière (Titre Foncier définitif et conformité du permis d’habiter) avant sa mise en vente.',
        questionEn: 'Do the villas in Chrifia and Marrakech hold a definitive Land Title (Titre Foncier)?',
        answerEn:
          'Yes. Nourlina Immobilier audits the official Conservation Foncière title deed and habitation permit before listing any villa.',
      },
      {
        questionFr: 'Un acheteur étranger ou MRE peut-il acquérir une villa à Marrakech ?',
        answerFr:
          'Tout acquéreur étranger ou Marocain Résident à l’Étranger peut acheter une villa en périmètre urbain titré sans contrainte particulière. En zone rurale agricole, notre équipe notariale gère l’obtention de l’attestation VNA (Vocation Non Agricole) lorsque requise.',
        questionEn: 'Can foreign buyers or Moroccan expats buy a villa in Marrakech?',
        answerEn:
          'Foreign nationals and Moroccan expats can freely purchase titled urban villas. For rural zoned estates, our notarial partners oversee VNA clearance whenever required.',
      },
    ],
  },
  'riads-marrakech': {
    slug: 'riads-marrakech',
    propertyType: 'riad',
    labelFr: 'Riads Médina',
    labelEn: 'Medina Riads',
    eyebrowFr: 'Patrimoine & Art de Vivre • Médina de Marrakech',
    eyebrowEn: 'Heritage & Architecture • Marrakech Medina',
    h1Fr: 'Riads Titrés à Vendre dans la Médina de Marrakech',
    h1En: 'Historic Titled Riads for Sale in Marrakech Medina',
    metaTitleFr: 'Riad à Vendre Marrakech Médina (Titré) | Achat Riad — Nourlina Immobilier',
    metaDescriptionFr:
      'Achat de riad titré au cœur de la Médina de Marrakech : patio arboré, architecture traditionnelle zellige et cèdre, terrasse vue Koutoubia. Accompagnement notarial dédié.',
    keywordsFr: [
      'riad a vendre marrakech',
      'achat riad medina marrakech',
      'riad titré marrakech',
      'riad maison d hotes a vendre marrakech',
      'immobilier medina marrakech',
    ],
    introFr:
      'Acquérir un riad dans la Médina historique de Marrakech exige une maîtrise rigoureuse du foncier (distinction Titre Foncier / Melkia, accessibilité, autorisations). Nourlina Immobilier sélectionne uniquement des riads titrés offrant de beaux volumes autour du patio central et des vues dégagées depuis la terrasse.',
    introEn:
      'Acquiring a riad inside Marrakech’s historic Medina requires strict title due diligence. Nourlina Immobilier curates strictly titled riads featuring authentic Moroccan craftsmanship, generous patios, and rooftop vistas.',
    sectorsFr: ['Médina Centre', 'Kasbah', 'Riad Zitoun', 'Bab Doukkala'],
    faqs: [
      {
        questionFr: 'Pourquoi privilégier un riad avec Titre Foncier plutôt qu’une Melkia en Médina ?',
        answerFr:
          'Le Titre Foncier inscrit à la Conservation Foncière garantit une propriété inattaquable, des limites cadastrales exactes et simplifie la revente ou l’exploitation en maison d’hôtes classée.',
        questionEn: 'Why choose a Titled Riad (Titre Foncier) over a Melkia deed in the Medina?',
        answerEn:
          'A Titre Foncier registered with the Land Registry guarantees indisputable ownership boundaries and streamlines resale or boutique guest-house licensing.',
      },
      {
        questionFr: 'Peut-on exploiter un riad acheté en Médina comme maison d’hôtes ou location saisonnière ?',
        answerFr:
          'Oui, sous réserve des autorisations d’exploitation touristique en vigueur. Nous vous accompagnons sur l’analyse du potentiel locatif et des démarches administratives.',
        questionEn: 'Can a Medina riad be operated as a guest house?',
        answerEn:
          'Yes, subject to hospitality licensing. We advise on rental yield estimates and administrative formalities.',
      },
    ],
  },
  'hotels-amizmiz-marrakech': {
    slug: 'hotels-amizmiz-marrakech',
    propertyType: 'hotel',
    labelFr: 'Hôtels & Maisons d’Hôtes',
    labelEn: 'Hotels & Guest Houses',
    eyebrowFr: 'Investissement Hôtelier • Route d’Amizmiz & Atlas',
    eyebrowEn: 'Hospitality Investment • Amizmiz Road & Atlas',
    h1Fr: 'Hôtels de Charme & Maisons d’Hôtes à Vendre à Marrakech et Amizmiz',
    h1En: 'Boutique Hotels & Guest Houses for Sale in Marrakech & Amizmiz',
    metaTitleFr: 'Hôtel & Maison d’Hôtes à Vendre Marrakech Amizmiz | Nourlina Immobilier',
    metaDescriptionFr:
      'Investissez dans un hôtel de charme ou une maison d’hôtes titrée à Marrakech et Amizmiz face aux montagnes de l’Atlas. Établissements équipés avec licences et fort rendement.',
    keywordsFr: [
      'hotel a vendre marrakech',
      'maison d hotes a vendre marrakech',
      'hotel a vendre amizmiz',
      'investissement hotelier marrakech',
      'achat maison d hotes maroc',
    ],
    introFr:
      'Opportunités d’investissement touristique clés en main dans l’hôtellerie de charme à Marrakech et dans les contreforts de l’Atlas (Amizmiz). Nous vérifions l’ensemble des actifs, le Titre Foncier, la licence d’exploitation et le potentiel de rentabilité.',
    introEn:
      'Turnkey hospitality investment opportunities in Marrakech and the foothills of the Atlas Mountains in Amizmiz, complete with Land Title verification and operating licenses.',
    sectorsFr: ['Route d’Amizmiz', 'Piémont de l’Atlas', 'Médina', 'Palmeraie'],
    faqs: [
      {
        questionFr: 'Quels documents vérifier avant d’acheter un hôtel ou une maison d’hôtes à Amizmiz / Marrakech ?',
        answerFr:
          'Il convient de vérifier le Titre Foncier, le classement / autorisation d’exploitation touristique, la conformité urbanistique des constructions et le bilan d’activité. Meriem coordonne ce dossier complet avec le notaire.',
        questionEn: 'What documents are verified before buying a hotel or guest house in Marrakech?',
        answerEn:
          'We review the Land Title, hospitality operating license, building conformity, and operational statements alongside an accredited Marrakech notary.',
      },
    ],
  },
  'appartements-gueliz-marrakech': {
    slug: 'appartements-gueliz-marrakech',
    propertyType: 'apartment',
    labelFr: 'Appartements Guéliz & Marrakech',
    labelEn: 'Gueliz & Marrakech Apartments',
    eyebrowFr: 'Résidences Modernes • Guéliz Centre & Douha',
    eyebrowEn: 'Modern Residences • Gueliz Center & Douha',
    h1Fr: 'Appartements à Vendre à Marrakech (Guéliz & Bab Marrakech)',
    h1En: 'Apartments for Sale in Marrakech (Gueliz & City Center)',
    metaTitleFr: 'Appartement à Vendre Guéliz Marrakech | Haut Standing & Titrés — Nourlina',
    metaDescriptionFr:
      'Appartements de prestige avec terrasse au cœur de Guéliz et appartements familiaux accessibles à Marrakech. Biens titrés, visites privées avec Nourlina Immobilier.',
    keywordsFr: [
      'appartement a vendre gueliz marrakech',
      'appartement haut standing marrakech',
      'achat appartement marrakech centre',
      'appartement bab marrakech douha',
      'immobilier gueliz marrakech',
    ],
    introFr:
      'Du grand appartement haut standing avec terrasse et marbre au cœur vibrant de Guéliz jusqu’aux appartements familiaux ensoleillés offrant un excellent rapport qualité-prix, découvrez nos lots titrés prêts à habiter ou à louer.',
    introEn:
      'From prime high-end apartments with sunlit terraces in the heart of Gueliz to well-located family apartments offering strong value and rental demand in Marrakech.',
    sectorsFr: ['Guéliz Centre', 'Hivernage', 'Bab Marrakech / Douha'],
    faqs: [
      {
        questionFr: 'Pourquoi investir dans un appartement à Guéliz à Marrakech ?',
        answerFr:
          'Guéliz concentre la demande locative annuelle et moyenne durée (cadres, professions libérales, pied-à-terre), offrant une liquidité élevée à la revente et des résidences sécurisées avec parking titré.',
        questionEn: 'Why invest in a Gueliz apartment in Marrakech?',
        answerEn:
          'Gueliz combines year-round residential and executive rental demand with high resale liquidity and secure modern buildings.',
      },
    ],
  },
  'terrains-al-haouz-marrakech': {
    slug: 'terrains-al-haouz-marrakech',
    propertyType: 'land',
    labelFr: 'Terrains & Domaines',
    labelEn: 'Land & Estates',
    eyebrowFr: 'Foncier & Projets • Province d’Al Haouz & Zerkten',
    eyebrowEn: 'Land Investment • Al Haouz & Atlas Axis',
    h1Fr: 'Terrains & Domaines Fonciers à Vendre à Marrakech et Al Haouz',
    h1En: 'Land Parcels & Estates for Sale in Marrakech & Al Haouz',
    metaTitleFr: 'Terrain à Vendre Marrakech Al Haouz (19 700 m² Zerkten) | Nourlina Immobilier',
    metaDescriptionFr:
      'Achat de grands terrains constructibles et domaines fonciers autour de Marrakech et Zerkten (Province d’Al Haouz) avec vue Atlas. Idéal écolodge ou domaine privé.',
    keywordsFr: [
      'terrain a vendre marrakech',
      'terrain al haouz a vendre',
      'terrain zerkten marrakech ouarzazate',
      'grand terrain projet touristique marrakech',
      'achat terrain vna maroc',
    ],
    introFr:
      'Terrains de grande superficie sur les axes stratégiques autour de Marrakech (Zerkten, Al Haouz, routes de l’Atlas), sélectionnés pour la qualité de leur topographie, leur accès goudronné et leur potentiel de développement (écolodge, maison d’hôtes, domaine).',
    introEn:
      'Expansive land parcels around Marrakech and Al Haouz selected for accessible road frontage, panoramic Atlas backdrops, and eco-lodge or private estate development.',
    sectorsFr: ['Zerkten / Al Haouz', 'Route d’Amizmiz', 'Périphérie Marrakech'],
    faqs: [
      {
        questionFr: 'Quelles précautions juridiques prendre avant d’acheter un terrain hors périmètre urbain à Marrakech ?',
        answerFr:
          'Il est indispensable de contrôler la note de renseignements urbanistiques, l’existence du Titre Foncier, le bornage exact et l’éligibilité à la VNA si l’acquéreur est de nationalité étrangère.',
        questionEn: 'What checks apply before buying rural land outside Marrakech urban boundaries?',
        answerEn:
          'Confirming the official urbanism note, Land Title boundaries, and VNA eligibility for foreign buyers is essential.',
      },
    ],
  },
  'commerces-gueliz-marrakech': {
    slug: 'commerces-gueliz-marrakech',
    propertyType: 'commercial',
    labelFr: 'Fonds de Commerce Guéliz',
    labelEn: 'Commercial & Restaurants',
    eyebrowFr: 'Immobilier Commercial • Artères Clés de Guéliz',
    eyebrowEn: 'Commercial Real Estate • Prime Gueliz',
    h1Fr: 'Fonds de Commerce & Restaurants de Prestige à Vendre à Guéliz Marrakech',
    h1En: 'Prestige Restaurants & Commercial Businesses for Sale in Gueliz Marrakech',
    metaTitleFr: 'Fonds de Commerce Restaurant à Vendre Guéliz Marrakech | Nourlina Immobilier',
    metaDescriptionFr:
      'Cession de fonds de commerce et restaurants gastronomiques équipés en emplacement n°1 à Guéliz Marrakech. Dossier complet et visite confidentielle sur rendez-vous.',
    keywordsFr: [
      'fonds de commerce a vendre marrakech',
      'restaurant a vendre gueliz marrakech',
      'local commercial gueliz marrakech',
      'cession restaurant marrakech',
    ],
    introFr:
      'Actifs commerciaux et cessions de fonds de commerce sur les emplacements les plus recherchés de Guéliz à Marrakech. Chaque dossier inclut l’analyse du bail commercial, des licences d’exploitation et de l’équipement professionnel.',
    introEn:
      'Prime hospitality and restaurant business assets in Marrakech’s busiest Guéliz avenues, presented under strict confidentiality with lease and equipment verification.',
    sectorsFr: ['Guéliz Centre', 'Avenue Mohammed V', 'Carré Eden'],
    faqs: [
      {
        questionFr: 'Comment se déroule la reprise d’un fonds de commerce de restaurant à Guéliz ?',
        answerFr:
          'L’opération s’effectue par acte notarié incluant le droit au bail, le matériel, les licences et la vérification des charges sociales/fiscales antérieures afin de sécuriser l’acquéreur.',
        questionEn: 'How is a restaurant business acquisition structured in Marrakech?',
        answerEn:
          'Transfers are executed via notarized deed covering lease rights, fixtures, licenses, and clearance of prior liabilities.',
      },
    ],
  },
};

export const CATEGORY_LIST: SeoCategoryConfig[] = Object.values(SEO_CATEGORIES);

export function getCategoryByPropertyType(type: PropertyType): SeoCategoryConfig | undefined {
  return CATEGORY_LIST.find((cat) => cat.propertyType === type);
}
