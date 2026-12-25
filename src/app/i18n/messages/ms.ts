import type { Messages } from './en';

/** Bahasa Melayu */
export const ms: Messages = {
  appName: 'Haze Watch',
  pageTitle: 'Haze Watch · Kualiti udara Asia Tenggara',
  cityPageTitle: (city, aqi, category) => `${city}: AQI AS ${aqi} (${category}) · Haze Watch`,
  skipToContent: 'Langkau ke kandungan utama',
  language: 'Bahasa',
  nav: { label: 'Bahagian', haze: 'Kualiti udara', quakes: 'Gempa bumi' },
  refresh: 'Muat semula',
  dataFor: 'Data untuk',
  checked: time => `disemak ${time}`,
  loadingReadings: 'Memuatkan bacaan…',
  tryAgain: 'Cuba lagi',
  noData: 'Tiada data',

  loadErrorTitle: 'Tidak dapat memuatkan bacaan terkini',
  showingReadingsFor: time => `Memaparkan bacaan untuk ${time}.`,
  errors: {
    offline: 'Tidak dapat menghubungi perkhidmatan kualiti udara. Semak sambungan anda dan cuba lagi.',
    rateLimited: 'Perkhidmatan kualiti udara sedang mengehadkan permintaan. Cuba lagi dalam beberapa minit.',
    api: detail => `Perkhidmatan kualiti udara memulangkan ralat: ${detail}`,
    unexpected: 'Berlaku ralat semasa memuatkan data kualiti udara.'
  },

  worstRightNow: 'Paling teruk sekarang:',
  loadingOverview: cities => `Memuatkan bacaan terkini untuk ${cities} bandar…`,
  readingsUnavailable: 'Bacaan kualiti udara tidak tersedia',
  headlineNone: 'Tiada bacaan tersedia buat masa ini',
  headlineUnhealthy: (n, total) => `Udara tidak sihat di ${n} daripada ${total} bandar`,
  headlineSensitive: (n, total) => `Tidak sihat bagi golongan sensitif di ${n} daripada ${total} bandar`,
  headlineClear: total => `Udara baik atau sederhana di semua ${total} bandar`,
  legendLabel: 'Bilangan bandar dalam setiap kategori AQI AS',
  cityCount: () => ' bandar',

  mapTitle: 'AQI AS mengikut bandar',
  mapLabel: 'Peta AQI AS mengikut bandar',
  mapLoading: 'Memuatkan peta…',
  mapHint: 'Pilih bandar untuk melihat bacaan dan ramalan 4 hari.',
  mapHintPins: 'Penanda menunjukkan AQI AS. Pilih satu untuk butiran dan ramalan 4 hari.',
  mapAttribution: 'Peta asas',

  modelEstimate: time =>
    `Anggaran model untuk ${time}. AQI dikira daripada purata zarahan dalam 24 jam lalu, jadi bacaan boleh kekal tinggi untuk seketika selepas udara pulih.`,
  healthAdvice: 'Nasihat kesihatan',
  pm25ThisHour: 'PM2.5 jam ini',
  whoGuideline: value => `Garis panduan WHO 24 jam: ${value}`,
  haze: 'Jerebu',
  aerosolOpticalDepth: value => `Kedalaman optik aerosol ${value}`,
  wind: 'Angin',
  windNote: 'Anak panah menunjukkan arah asap bergerak',
  windUnavailable: 'Tidak tersedia',
  windCalm: 'Tenang',
  windFrom: (kmh, direction) => `${kmh} km/j dari ${direction}`,
  windShort: (kmh, direction) => `${kmh} km/j ${direction}`,
  ozone: 'Ozon',
  carbonMonoxide: 'Karbon monoksida',
  noReading: 'Tiada bacaan untuk bandar ini buat masa ini.',

  dailyOutlook: 'Tinjauan harian',
  localTimeIn: city => `waktu tempatan ${city}`,
  day: 'Hari',
  peakUsAqi: 'AQI AS tertinggi',
  peakPm25: 'PM2.5 tertinggi',
  today: 'Hari ini',
  tomorrow: 'Esok',
  forecastError: 'Tidak dapat memuatkan ramalan',

  chartTitle: 'AQI AS setiap jam',
  chartTitleIn: city => `AQI AS setiap jam di ${city}`,
  chartRange: '2 hari lalu dan ramalan 4 hari.',
  chartAriaTitle: 'Carta AQI AS setiap jam.',
  chartNow: reading => `Kini ${reading}.`,
  chartForecastPeak: (reading, when) => `Puncak ramalan ${reading} pada ${when}.`,
  chartNowLabel: 'Kini',
  chartPeakLabel: (aqi, when) => `Puncak ${aqi} · ${when}`,
  chartKeyHistory: 'Sejarah model',
  chartKeyForecast: 'Ramalan',
  chartKeyPeak: 'Puncak ramalan',
  chartEmpty: 'Data setiap jam untuk bandar ini tidak mencukupi untuk melukis carta.',

  citiesHeading: 'Bandar',
  country: 'Negara',
  allCountries: 'Semua negara',
  sort: 'Isih',
  sortWorst: 'Udara paling teruk dahulu',
  sortBest: 'Udara paling bersih dahulu',
  sortName: 'Nama (A–Z)',
  listSummary: (n, country, order) =>
    `${country ? `${n} di ${country}` : `${n} bandar`}, ${{ worst: 'udara paling teruk dahulu', best: 'udara paling bersih dahulu', name: 'A–Z' }[order]}`,
  noCitiesMatch: 'Tiada bandar yang sepadan dengan penapis ini.',
  tableCaption: 'Bacaan semasa mengikut bandar',
  windColumn: 'Angin dari',
  peak4Day: 'Puncak 4 hari',
  showAllCities: n => `Tunjukkan semua ${n} bandar`,
  showFirst: n => `Tunjukkan ${n} yang pertama`,
  views: { label: 'Paparan bandar', list: 'Senarai', map: 'Peta' },
  backToCities: 'Kembali ke senarai bandar',
  rightNow: 'Sekarang',

  showing: (city, aqi, category) => `Memaparkan ${city}: AQI AS ${aqi}, ${category}.`,
  showingNoData: city => `Memaparkan ${city}.`,

  aboutHeading: 'Tentang data ini',
  aboutModelBefore: 'Bacaan ini ialah ',
  aboutModelStrong: 'anggaran model',
  aboutModelAfter:
    ' daripada Copernicus Atmosphere Monitoring Service (CAMS), disediakan oleh Open-Meteo pada grid kira-kira 45 km. Ia menggambarkan asap serantau dengan baik tetapi boleh berbeza daripada stesen pemantauan, terutamanya berhampiran kebakaran atau di pusat bandar yang padat. Nilai baharu diambil sejurus selepas setiap jam semasa halaman dibuka.',
  aboutIndex:
    'Nilai menggunakan Indeks Kualiti Udara (AQI) EPA AS. Indeks kebangsaan dikira secara berbeza, jadi PSI Singapura, IPU Malaysia dan ISPU Indonesia tidak akan sama tepat dengan angka ini.',
  sourcesHeading: 'Bacaan dan nasihat rasmi',
  sources: {
    sg: 'Singapura: Maklumat jerebu NEA',
    my: 'Malaysia: Indeks Pencemar Udara (APIMS)',
    id: 'Indonesia: Indeks Standard Pencemar Udara (ISPU)',
    th: 'Thailand: Air4Thai',
    asmc: 'ASEAN Specialised Meteorological Centre: jerebu dan titik panas serantau',
    firms: 'NASA FIRMS: peta kebakaran aktif'
  },
  footerDataBefore: 'Data kualiti udara dan angin oleh ',
  footerDataAfter:
    ' (CC BY 4.0), dijana menggunakan maklumat Copernicus Atmosphere Monitoring Service. Peta asas: Natural Earth.',
  footerDisclaimer: 'Bukan nasihat rasmi. Ikut panduan pihak berkuasa tempatan anda.',

  quakes: {
    pageTitle: 'Gempa bumi di Asia Tenggara · Haze Watch',
    loading: 'Memuatkan data gempa bumi…',
    updated: time => `Dikemas kini ${time}`,
    loadErrorTitle: 'Tidak dapat memuatkan data gempa bumi',
    errors: {
      offline: 'Tidak dapat menghubungi perkhidmatan gempa bumi USGS. Semak sambungan anda dan cuba lagi.',
      rateLimited: 'Perkhidmatan gempa bumi USGS sedang mengehadkan permintaan. Cuba lagi dalam beberapa minit.',
      api: detail => `Perkhidmatan gempa bumi USGS memulangkan ralat: ${detail}`,
      unexpected: 'Berlaku masalah semasa memuatkan data gempa bumi.'
    },

    latestKicker: 'Gempa bumi ketara terkini',
    latestHeadline: (mag, place) => `Magnitud ${mag}, ${place}`,
    latestWhen: (when, ago) => `${when} (${ago})`,
    latestNone: 'Tiada gempa bumi ketara ditemui bagi rantau ini',
    latestUnavailable: 'Tidak dapat memuatkan gempa bumi ketara terkini',
    latestShow: 'Tunjukkan pada peta',
    seeDetails: 'Lihat butiran',
    unknownPlace: 'Lokasi tidak dinamakan',

    summary: (n, mag, period) =>
      `${n} gempa bumi bermagnitud ${mag} atau lebih ${
        { month: 'dalam 30 hari lalu', year: 'dalam setahun lalu', decade: 'dalam 10 tahun lalu', century: 'sejak 1900' }[period]
      }`,
    strongest: 'Paling kuat:',

    mapTitle: 'Episentrum mengikut magnitud dan kedalaman',
    mapLabel: 'Peta episentrum gempa bumi',
    mapHint: 'Bulatan yang lebih besar bermaksud gempa bumi yang lebih kuat. Pilih satu untuk butirannya.',
    keyLabel: 'Petunjuk peta',
    depthClasses: { shallow: 'Cetek', intermediate: 'Pertengahan', deep: 'Dalam' },
    depthRanges: { shallow: 'kurang daripada 70 km', intermediate: '70–300 km', deep: '300 km atau lebih' },
    keySignificant: 'Ketara',
    keyLatest: 'Ketara terkini',

    detailKicker: 'Gempa bumi dipilih',
    selectPrompt: 'Pilih gempa bumi pada peta atau dalam senarai untuk butirannya.',
    magnitude: 'Magnitud',
    magnitudeType: type => `Skala: ${type}`,
    depth: 'Kedalaman',
    depthKm: km => `${km} km`,
    depthWithClass: (km, depthClass) => `${km}, ${depthClass}`,
    time: 'Masa',
    timeUtc: time => `${time} UTC`,
    epicentre: 'Episentrum',
    latLon: (lat, ns, lon, ew) => `${lat}° ${ns === 'N' ? 'U' : 'S'}, ${lon}° ${ew === 'E' ? 'T' : 'B'}`,
    significantNote: 'USGS menilai ini sebagai gempa bumi ketara.',
    pager: 'Anggaran impak (PAGER)',
    pagerLevels: {
      green: 'Hijau: sedikit atau tiada kerosakan dijangka',
      yellow: 'Kuning: sedikit kerosakan dan korban mungkin berlaku',
      orange: 'Jingga: kerosakan dan korban yang ketara berkemungkinan',
      red: 'Merah: kerosakan dan korban yang meluas amat berkemungkinan'
    },
    pagerNone: 'Tiada anggaran dikeluarkan',
    tsunamiTitle: 'Gempa bumi di kawasan laut',
    tsunamiNote:
      'USGS menandakan gempa bumi besar yang berlaku di laut. Tanda ini tidak bermakna tsunami berlaku — rujuk pusat amaran tsunami negara anda.',
    felt: 'Laporan dirasai',
    feltCount: n => `${n} orang melaporkan merasainya`,
    feltNone: 'Belum ada',
    usgsLink: 'Butiran penuh di halaman peristiwa USGS',
    placeNote: 'Keterangan lokasi daripada USGS, dalam bahasa Inggeris.',

    listHeading: 'Gempa bumi',
    period: 'Tempoh',
    periods: { month: '30 hari lalu', year: 'Setahun lalu', decade: '10 tahun lalu', century: 'Sejak 1900' },
    minMagnitude: 'Magnitud',
    magnitudeAtLeast: mag => `${mag} atau lebih`,
    sortNewest: 'Terbaharu dahulu',
    sortStrongest: 'Paling kuat dahulu',
    showMore: n => `Tunjukkan ${n} lagi`,
    shownOf: (shown, total) => `Menunjukkan ${shown} daripada ${total}`,
    noneMatch: 'Tiada gempa bumi yang sepadan dengan penapis ini.',
    tableCaption: 'Gempa bumi dalam tempoh yang dipilih',
    place: 'Lokasi',
    feltBy: 'Dirasai oleh',
    viewLabel: 'Paparan gempa bumi',
    backToList: 'Kembali ke senarai gempa bumi',
    showing: (mag, place) => `Menunjukkan magnitud ${mag}, ${place}.`,

    aboutHeading: 'Tentang data ini',
    aboutSource:
      'Data gempa bumi diambil daripada katalog ComCat Kajian Geologi Amerika Syarikat (USGS), yang menggabungkan laporan daripada rangkaian seismik di seluruh dunia, termasuk agensi kebangsaan di rantau ini. Gempa bumi terkini disemak semula apabila lebih banyak data diterima, jadi magnitud dan lokasi boleh berubah dalam beberapa jam pertama. Senarai dimuat semula setiap beberapa minit semasa halaman dibuka.',
    aboutSignificant:
      'Tempoh yang lebih pendek merangkumi gempa bumi yang lebih kecil: magnitud 4.5 ke atas bagi 30 hari lalu, 5 bagi setahun lalu, 6 bagi 10 tahun dan 7 sejak 1900. “Ketara” mengikut USGS, yang menilai setiap peristiwa berdasarkan magnitud, laporan dirasai dan anggaran impak.',
    agenciesHeading: 'Maklumat gempa bumi dan tsunami kebangsaan',
    agencies: {
      id: 'Indonesia: amaran gempa bumi dan tsunami BMKG',
      ph: 'Filipina: maklumat gempa bumi PHIVOLCS',
      my: 'Malaysia: maklumat gempa bumi dan tsunami MetMalaysia',
      th: 'Thailand: Bahagian Pemerhatian Gempa Bumi TMD',
      usgsMap: 'USGS: gempa bumi terkini di seluruh dunia',
      pager: 'USGS PAGER: anggaran impak'
    },
    footerData: 'Data gempa bumi: Kajian Geologi Amerika Syarikat (domain awam). Peta asas: Natural Earth.',
    footerDisclaimer: 'Bukan perkhidmatan amaran. Dalam kecemasan, ikut agensi kebangsaan dan pihak berkuasa tempatan anda.'
  },

  categories: {
    good: { label: 'Baik', short: 'Baik', advice: 'Kualiti udara memuaskan. Teruskan aktiviti luar seperti biasa.' },
    moderate: {
      label: 'Sederhana',
      short: 'Sederhana',
      advice:
        'Boleh diterima oleh kebanyakan orang. Jika anda sangat sensitif terhadap pencemaran udara, pertimbangkan untuk memendekkan atau mengurangkan intensiti aktiviti luar.'
    },
    sensitive: {
      label: 'Tidak sihat bagi golongan sensitif',
      short: 'Golongan sensitif',
      advice:
        'Kanak-kanak, warga emas, wanita hamil dan mereka yang mempunyai penyakit jantung atau paru-paru patut mengurangkan aktiviti luar yang lama atau berat.'
    },
    unhealthy: {
      label: 'Tidak sihat',
      short: 'Tidak sihat',
      advice:
        'Semua orang patut mengurangkan aktiviti luar yang lama atau berat; golongan sensitif patut mengelakkannya. Pakai topeng N95 yang muat dengan baik jika perlu berada lama di luar.'
    },
    'very-unhealthy': {
      label: 'Sangat tidak sihat',
      short: 'Sangat tidak sihat',
      advice:
        'Semua orang patut mengelakkan aktiviti luar yang lama atau berat. Golongan sensitif patut kekal di dalam rumah dengan tingkap tertutup dan, jika boleh, menghidupkan penulen udara.'
    },
    hazardous: {
      label: 'Berbahaya',
      short: 'Berbahaya',
      advice:
        'Semua orang patut mengelakkan semua aktiviti fizikal di luar dan kekal di dalam rumah dengan tingkap tertutup. Ikut nasihat pihak berkuasa kesihatan tempatan.'
    }
  },
  hazeLevels: { clear: 'Cerah', light: 'Jerebu nipis', hazy: 'Berjerebu', thick: 'Jerebu tebal' },
  compass: { N: 'utara', NE: 'timur laut', E: 'timur', SE: 'tenggara', S: 'selatan', SW: 'barat daya', W: 'barat', NW: 'barat laut' },
  placeWithArea: (area, country) => `${area}, ${country}`,
  cityState: 'Negara kota',
  countries: {
    BN: 'Brunei',
    KH: 'Kemboja',
    ID: 'Indonesia',
    LA: 'Laos',
    MY: 'Malaysia',
    MM: 'Myanmar',
    PH: 'Filipina',
    SG: 'Singapura',
    TH: 'Thailand',
    TL: 'Timor-Leste',
    VN: 'Vietnam'
  },
  areas: {
    Penang: 'Pulau Pinang',
    'East Java': 'Jawa Timur',
    'North Sumatra': 'Sumatera Utara',
    'Riau Islands': 'Kepulauan Riau',
    'South Sumatra': 'Sumatera Selatan',
    'West Kalimantan': 'Kalimantan Barat',
    'Central Kalimantan': 'Kalimantan Tengah',
    'South Kalimantan': 'Kalimantan Selatan',
    'East Kalimantan': 'Kalimantan Timur'
  },
  cityNames: {
    singapore: 'Singapura'
  }
};
