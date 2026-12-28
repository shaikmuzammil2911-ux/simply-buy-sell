// Hierarchical Location Data: State -> District -> Constituency -> Urban / Rural -> Localities / Towns / Villages

export const LOCATION_HIERARCHY = {
  'Andhra Pradesh': {
    Guntur: {
      'Guntur West': {
        Urban: [
          '1 Town',
          '2 Town',
          'Brodipet',
          'Arundelpet',
          'Pattabhipuram',
          'Lakshmipuram',
          'Vidyanagar',
          'Syamala Nagar',
          'Chandramouli Nagar',
          'Gujjanagundla',
          'Koritepadu',
        ],
        Rural: ['Nallapadu Rural', 'Gorantla Rural', 'Pedapalakaluru', 'Adavitakkellapadu'],
      },
      'Guntur East': {
        Urban: [
          '1 Town',
          '2 Town',
          'Kothapet',
          'Lalapet',
          'Old Guntur',
          'Sangadigunta',
          'Autonagar',
          'Srinivasa Rao Thota',
          'Nallacheruvu',
        ],
        Rural: ['Pedakakani', 'Namburu', 'Venigandla'],
      },
      Ponnur: {
        Urban: ['Ponnur Town', '1 Town (Ponnur)', '2 Town (Ponnur)', 'Nidubrolu'],
        Rural: ['Ponnur Rural', 'Chebrolu', 'Vellalur', 'Munipalle', 'Chintalapudi', 'Vadlamudi'],
      },
      'Tadikonda (Amaravati)': {
        Urban: ['Amaravati Capital Core', 'Tadikonda Town', 'Thullur Urban'],
        Rural: [
          'Thullur',
          'Rayapudi',
          'Mandadam',
          'Velagapudi',
          'Nelapadu',
          'Nekkallu',
          'Lingayapalem',
          'Kuragallu',
          'Inavolu',
          'Nidamarru',
          'Tadikonda',
          'Ravela',
          'Medikonduru',
          'Phirangipuram',
        ],
      },
      Mangalagiri: {
        Urban: ['Mangalagiri Town', '1 Town (Mangalagiri)', '2 Town (Mangalagiri)', 'Tadepalli', 'Undavalli', 'Kunchanapalli'],
        Rural: ['Atmakur', 'Nutakki', 'Chinakakani', 'Kaza', 'Duggirala', 'Chiluvuru'],
      },
      Tenali: {
        Urban: ['Tenali 1 Town', 'Tenali 2 Town', 'Morrispet', 'Ithanagar', 'Chenchupet', 'Nazerpet'],
        Rural: ['Tenali Rural', 'Kollipara', 'Angalakuduru', 'Kolakaluru', 'Burripalem'],
      },
      Prathipadu: {
        Urban: ['Prathipadu Town', 'Kakumanu Town'],
        Rural: ['Prathipadu', 'Kakumanu', 'Pedanandipadu', 'Vatticherukuru', 'Edlapadu'],
      },
    },
    Palnadu: {
      Narasaraopet: {
        Urban: ['Narasaraopet 1 Town', 'Narasaraopet 2 Town', 'Prakash Nagar', 'Palnadu Road'],
        Rural: ['Rompicherla', 'Lingamguntla', 'Ravipadu'],
      },
      Chilakaluripet: {
        Urban: ['Chilakaluripet 1 Town', 'Chilakaluripet 2 Town', 'Purushothapatnam'],
        Rural: ['Nadendla', 'Edlapadu Rural', 'Pasumarru'],
      },
      Sattenapalli: {
        Urban: ['Sattenapalli Town', '1 Town (Sattenapalli)', '2 Town (Sattenapalli)'],
        Rural: ['Muppalla', 'Rajupalem', 'Nekarikallu'],
      },
      Pedakurapadu: {
        Urban: ['Pedakurapadu Town', 'Krosuru Town'],
        Rural: ['Pedakurapadu', 'Amaravati (Dharanikota)', 'Atchampet', 'Bellamkonda'],
      },
    },
    Bapatla: {
      Bapatla: {
        Urban: ['Bapatla 1 Town', 'Bapatla 2 Town', 'Suryalanka Road'],
        Rural: ['Karlapalem', 'Pittalavanipalem', 'Vedullapalli'],
      },
      Chirala: {
        Urban: ['Chirala 1 Town', 'Chirala 2 Town', 'Perala'],
        Rural: ['Vetapalem', 'Epurupalem', 'Vodarevu'],
      },
      Repalle: {
        Urban: ['Repalle 1 Town', 'Repalle 2 Town'],
        Rural: ['Nizampatnam', 'Nagaram', 'Cherukupalli'],
      },
    },
    'NTR (Vijayawada)': {
      'Vijayawada Central': {
        Urban: ['1 Town', '2 Town', 'Governorpet', 'Suryaraopet', 'Mutyalampadu', 'Satyanarayanapuram'],
        Rural: ['Nunna', 'Payakapuram Outskirts'],
      },
      'Vijayawada East': {
        Urban: ['Benz Circle', 'Patamata', 'Auto Nagar', 'Poranki', 'Kanuru', 'Gunadala'],
        Rural: ['Tadigadapa', 'Enikepadu', 'Nidamanuru'],
      },
      'Vijayawada West': {
        Urban: ['1 Town', 'Bhavanipuram', 'Vidyadharapuram', 'Gollapudi'],
        Rural: ['Ibrahimpatnam', 'Kondapalli'],
      },
      Mylavaram: {
        Urban: ['Mylavaram Town', 'Ibrahimpatnam Urban'],
        Rural: ['Mylavaram', 'G. Konduru', 'Reddigudem'],
      },
    },
    Krishna: {
      Gannavaram: {
        Urban: ['Gannavaram Town', 'Airport Corridor', 'Kesarapalli'],
        Rural: ['Unguturu', 'Bapulapadu', 'Veeravalli'],
      },
      Penamaluru: {
        Urban: ['Poranki', 'Kanuru', 'Tadigadapa', 'Vuyyuru Town'],
        Rural: ['Kankipadu', 'Gosala', 'Thotlavalluru'],
      },
      Gudivada: {
        Urban: ['Gudivada 1 Town', 'Gudivada 2 Town', 'Rajendra Nagar'],
        Rural: ['Nandivada', 'Gudlavalleru', 'Mudinepalli'],
      },
    },
    Visakhapatnam: {
      'Visakhapatnam East': {
        Urban: ['MVP Colony', 'Madhurawada', 'Rushikonda', 'Seethammadhara', '1 Town', '2 Town'],
        Rural: ['Bheemunipatnam Rural', 'Anandapuram'],
      },
      'Gajuwaka': {
        Urban: ['Gajuwaka', 'Kurmannapalem', 'Pedagantyada'],
        Rural: ['Parawada', 'Sabbavaram'],
      },
    },
  },
  Telangana: {
    Hyderabad: {
      Khairatabad: {
        Urban: ['Banjara Hills', 'Jubilee Hills', 'Somajiguda', 'Panjagutta'],
        Rural: [],
      },
      Serilingampally: {
        Urban: ['Madhapur', 'Gachibowli', 'Kondapur', 'Miyapur', 'Chandanagar'],
        Rural: ['Tellapur', 'Kollur'],
      },
    },
    Rangareddy: {
      Rajendranagar: {
        Urban: ['Attapur', 'Narsingi', 'Kokapet', 'Manikonda'],
        Rural: ['Shamshabad', 'Moinabad', 'Shankarpally'],
      },
      Maheshwaram: {
        Urban: ['Tukkuguda', 'Adibatla', 'Badangpet'],
        Rural: ['Maheshwaram', 'Kandukur'],
      },
    },
  },
};

export const PROPERTY_TYPES = [
  { id: 'lps_plots', label: 'Amaravati LPS Plots' },
  { id: 'open_plots', label: 'Open Plots' },
  { id: 'apartments', label: 'Apartment Flats' },
  { id: 'houses', label: 'Individual Houses' },
  { id: 'commercial', label: 'Commercial Properties' },
  { id: 'agricultural', label: 'Agricultural Lands' },
];

// Helper to infer constituency for legacy Amaravati mock plots that only have village names
const AMARAVATI_VILLAGES_SET = new Set([
  'thullur',
  'rayapudi',
  'mandadam',
  'velagapudi',
  'nelapadu',
  'nekkallu',
  'lingayapalem',
  'kuragallu',
  'inavolu',
  'nidamarru',
  'tadikonda',
  'ravela',
  'medikonduru',
]);

export function getInferredLocation(property) {
  const state = property.state || 'Andhra Pradesh';
  const district = property.district || 'Guntur';
  const villageLower = (property.village || '').toLowerCase();
  const constituency =
    property.constituency ||
    (AMARAVATI_VILLAGES_SET.has(villageLower) ? 'Tadikonda (Amaravati)' : 'Guntur West');
  const locationType =
    property.locationType ||
    (AMARAVATI_VILLAGES_SET.has(villageLower) ? 'Rural' : 'Urban');
  const locality = property.localityName || property.village || '';
  return { state, district, constituency, locationType, locality };
}

export function getStates() {
  return Object.keys(LOCATION_HIERARCHY);
}

export function getDistricts(state) {
  if (!state || !LOCATION_HIERARCHY[state]) return [];
  return Object.keys(LOCATION_HIERARCHY[state]);
}

export function getConstituencies(state, district) {
  if (!state || !district || !LOCATION_HIERARCHY[state]?.[district]) return [];
  return Object.keys(LOCATION_HIERARCHY[state][district]);
}

export function getLocalities(state, district, constituency, locationType) {
  const constObj = LOCATION_HIERARCHY[state]?.[district]?.[constituency];
  if (!constObj) return [];
  if (locationType === 'Urban') return constObj.Urban || [];
  if (locationType === 'Rural') return constObj.Rural || [];
  return [...(constObj.Urban || []), ...(constObj.Rural || [])];
}
