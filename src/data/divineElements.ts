/**
 * Sacred spiritual metadata and authentic scriptural symbolism for Mahadev's divine attributes.
 * Formulated with traditional reverence and canonical Vedic/Puranic source references.
 */

export type DivineElementId = 'trishul' | 'linga' | 'trinetra' | 'chandra' | 'vasuki'

export interface DivineElementData {
  id: DivineElementId
  sanskritName: string
  title: string
  epithet: string
  symbolism: string[]
  scripturalMeaning: string
  traditionalMantra: string
  mantraMeaning: string
  sourceReference: string
  cameraFocus: [number, number, number]
  cameraTarget: [number, number, number]
}

export const DIVINE_ELEMENTS: Record<DivineElementId, DivineElementData> = {
  trishul: {
    id: 'trishul',
    sanskritName: 'त्रिशूल',
    title: 'The Divine Trident',
    epithet: 'Trishūladhārī (The Bearer of the Sacred Trident)',
    symbolism: [
      'Mastery over the three Gunas: Sattva (purity/equilibrium), Rajas (passion/action), and Tamas (inertia/darkness).',
      'Harmonization of the cosmic cycles: Srishti (Creation), Sthiti (Preservation), and Samhara (Dissolution).',
      'The meeting and elevation of the three subtle energy Nadis: Ida, Pingala, and central Sushumna.',
    ],
    scripturalMeaning:
      'The Trishul represents Lord Shiva’s sovereignty over the three planes of existence and His power to sever the threefold miseries (Adhyatmika, Adhidaivika, Adhibhautika) of material existence.',
    traditionalMantra: 'ॐ नमः शिवाय',
    mantraMeaning: 'I bow in reverence to Shiva, the supreme auspicious consciousness.',
    sourceReference: 'Krishna Yajurveda, Taittiriya Samhita 4.5.8 (Shri Rudram / Rudraprasna)',
    cameraFocus: [2.8, 4.8, 4.8],
    cameraTarget: [2.6, 4.8, 0.2],
  },

  linga: {
    id: 'linga',
    sanskritName: 'शिवलिंग',
    title: 'The Cosmic Symbol of Formless Reality',
    epithet: 'Jyotirlinga (Pillar of Infinite Cosmic Light)',
    symbolism: [
      'The word "Linga" in Sanskrit denotes an eternal sign or mark of the unmanifest, infinite Reality (Brahman).',
      'The cylindrical shaft symbolizes pure formless consciousness (Arupa Shiva).',
      'The sacred Pitha (pedestal) represents the cosmic womb of creative energy (Shakti), demonstrating the indivisible unity of Consciousness and Energy.',
    ],
    scripturalMeaning:
      'Described in the Shiva Purana (Vidyeshvara Samhita) as the beginningless and endless pillar of luminous cosmic fire (Jyotirlinga) that transcends all spatial and temporal limits.',
    traditionalMantra: 'ब्रह्ममुरारिसुरार्चितलिङ्गं निर्मलभासितशोभितलिङ्गम् । जन्मजदुःखविनाशकलिङ्गं तत् प्रणमामि सदाशिवलिङ्गम् ॥',
    mantraMeaning: 'I bow before the eternal Sadashiva Lingam, revered by Brahma, Vishnu and the Devas, radiant and pure, destroyer of the sorrows of birth and rebirth.',
    sourceReference: 'Lingashtakam (Verse 1), Shiva Purana & Stotra Sahitya',
    cameraFocus: [18, -1, 7.5],
    cameraTarget: [18, -2, 0],
  },

  trinetra: {
    id: 'trinetra',
    sanskritName: 'त्रिनेत्र / ज्ञानचक्षु',
    title: 'The Eye of Wisdom & Cosmic Perception',
    epithet: 'Trilocana (The Three-Eyed Lord)',
    symbolism: [
      'The right and left eyes represent the Sun (Surya) and Moon (Chandra)—governing time, space, and external reality.',
      'The central Third Eye represents Agni (Divine Fire) and transcendent spiritual intuition (Jnana).',
      'The sacred power that dissolves Maya (cosmic illusion), ignorance (Avidya), and worldly attachment.',
    ],
    scripturalMeaning:
      'The Third Eye signifies direct, non-dual spiritual vision. When focused inwardly, it reveals supreme truth; when opened outward, it dissolves false duality back into primordial unity.',
    traditionalMantra: 'ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम् । उर्वारुकमिव बन्धनान्मृत्योर्मुक्षीय मामृतात् ॥',
    mantraMeaning: 'We worship the Three-Eyed Lord, the fragrant one who nourishes all beings. As a ripe cucumber is severed from its stalk, may He liberate us from mortality unto immortality.',
    sourceReference: 'Rigveda (Mandala 7, Sukta 59, Mantra 12) — The Maha Mrityunjaya Mantra',
    cameraFocus: [0, 2.65, 2.6],
    cameraTarget: [0, 2.52, 0.76],
  },

  chandra: {
    id: 'chandra',
    sanskritName: 'अर्धचन्द्र',
    title: 'The Crescent Moon of Serenity & Time',
    epithet: 'Candraśekhara (The Lord Adorned with the Moon)',
    symbolism: [
      'Adorned in His matted locks (Jata), representing absolute mastery over Kala (time) and cyclical cosmic rhythms.',
      'Represents the human mind (Manas) elevated into pure equanimity, serene illumination, and tranquil stillness.',
      'Symbol of the immortal nectar of divine realization (Amrita / Soma).',
    ],
    scripturalMeaning:
      'When the Moon sought refuge from affliction, Lord Shiva placed him upon His head, signifying divine grace, perpetual renewal, and the cooling balm of peace amidst cosmic heat.',
    traditionalMantra: 'ॐ चन्द्रशेखराय नमः',
    mantraMeaning: 'Salutations to Lord Shiva, whose crest is adorned by the gentle crescent moon.',
    sourceReference: 'Shiva Sahasranama (Mahabharata, Anushasana Parva 149; Shiva Purana Kotirudra Samhita 42)',
    cameraFocus: [-0.42, 3.12, 2.2],
    cameraTarget: [-0.42, 3.05, 0.38],
  },

  vasuki: {
    id: 'vasuki',
    sanskritName: 'नागेन्द्र वासुकी',
    title: 'The Serpent of Fearlessness & Kundalini',
    epithet: 'Nāgendrahāra (Adorned with the King of Serpents)',
    symbolism: [
      'Coiled three times around Lord Shiva’s neck, signifying total transcendence over past, present, and future.',
      'Embodiment of fearlessness in the presence of death (Mrityu) and lethal poisons.',
      'Represents the awakened, fully controlled primordial spiritual energy (Kundalini Shakti).',
    ],
    scripturalMeaning:
      'Symbolizes that deadly forces when united with divine consciousness become harmonious ornaments of wisdom, expressing supreme fearlessness and universal compassion for all creatures.',
    traditionalMantra: 'नागेन्द्रहाराय त्रिलोचनाय भस्माङ्गरागाय महेश्वराय । नित्याय शुद्धाय दिगम्बराय तस्मै नकाराय नमः शिवाय ॥',
    mantraMeaning: 'Salutations to the great Lord Maheshwara, adorned with the king of serpents, the three-eyed one, His body graced with sacred ash, eternal, pure, and unbounded.',
    sourceReference: 'Shri Shiva Panchakshara Stotram (Verse 1), attributed to Adi Shankaracharya',
    cameraFocus: [0, 2.05, 2.8],
    cameraTarget: [0, 1.85, 0.62],
  },
}
