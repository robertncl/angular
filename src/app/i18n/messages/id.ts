import type { Messages } from './en';

/** Bahasa Indonesia */
export const id: Messages = {
  appName: 'Haze Watch',
  pageTitle: 'Haze Watch · Kualitas udara Asia Tenggara',
  cityPageTitle: (city, aqi, category) => `${city}: AQI AS ${aqi} (${category}) · Haze Watch`,
  skipToContent: 'Lewati ke konten utama',
  language: 'Bahasa',
  nav: { label: 'Bagian', haze: 'Kualitas udara', quakes: 'Gempa bumi' },
  refresh: 'Muat ulang',
  dataFor: 'Data untuk',
  checked: time => `diperiksa ${time}`,
  loadingReadings: 'Memuat data…',
  tryAgain: 'Coba lagi',
  noData: 'Tidak ada data',

  loadErrorTitle: 'Gagal memuat data terbaru',
  showingReadingsFor: time => `Menampilkan data pukul ${time}.`,
  errors: {
    offline: 'Tidak dapat terhubung ke layanan kualitas udara. Periksa koneksi Anda, lalu coba lagi.',
    rateLimited: 'Layanan kualitas udara sedang membatasi permintaan. Coba lagi dalam beberapa menit.',
    api: detail => `Layanan kualitas udara mengembalikan galat: ${detail}`,
    unexpected: 'Terjadi kesalahan saat memuat data kualitas udara.'
  },

  worstRightNow: 'Terburuk saat ini:',
  loadingOverview: cities => `Memuat data terbaru untuk ${cities} kota…`,
  readingsUnavailable: 'Data kualitas udara tidak tersedia',
  headlineNone: 'Belum ada data saat ini',
  headlineUnhealthy: (n, total) => `Udara tidak sehat di ${n} dari ${total} kota`,
  headlineSensitive: (n, total) => `Tidak sehat bagi kelompok sensitif di ${n} dari ${total} kota`,
  headlineClear: total => `Udara baik atau sedang di semua ${total} kota`,
  legendLabel: 'Jumlah kota di setiap kategori AQI AS',
  cityCount: () => ' kota',

  mapTitle: 'AQI AS per kota',
  mapLabel: 'Peta AQI AS per kota',
  mapLoading: 'Memuat peta…',
  mapHint: 'Pilih kota untuk melihat kondisi udara dan prakiraan 4 hari.',
  mapHintPins: 'Penanda menunjukkan AQI AS. Pilih salah satu untuk detail dan prakiraan 4 hari.',
  mapAttribution: 'Peta dasar',

  modelEstimate: time =>
    `Perkiraan model untuk ${time}. AQI dihitung dari rata-rata partikel selama 24 jam terakhir, sehingga bisa tetap tinggi beberapa saat setelah udara membaik.`,
  healthAdvice: 'Saran kesehatan',
  pm25ThisHour: 'PM2.5 jam ini',
  whoGuideline: value => `Pedoman WHO 24 jam: ${value}`,
  haze: 'Kabut asap',
  aerosolOpticalDepth: value => `Kedalaman optik aerosol ${value}`,
  wind: 'Angin',
  windNote: 'Panah menunjukkan arah asap bergerak',
  windUnavailable: 'Tidak tersedia',
  windCalm: 'Tenang',
  windFrom: (kmh, direction) => `${kmh} km/jam dari ${direction}`,
  windShort: (kmh, direction) => `${kmh} km/jam ${direction}`,
  ozone: 'Ozon',
  carbonMonoxide: 'Karbon monoksida',
  noReading: 'Belum ada data untuk kota ini.',

  dailyOutlook: 'Prakiraan harian',
  localTimeIn: city => `waktu setempat ${city}`,
  day: 'Hari',
  peakUsAqi: 'AQI AS tertinggi',
  peakPm25: 'PM2.5 tertinggi',
  today: 'Hari ini',
  tomorrow: 'Besok',
  forecastError: 'Gagal memuat prakiraan',

  chartTitle: 'AQI AS per jam',
  chartTitleIn: city => `AQI AS per jam di ${city}`,
  chartRange: '2 hari terakhir dan prakiraan 4 hari.',
  chartAriaTitle: 'Grafik AQI AS per jam.',
  chartNow: reading => `Saat ini ${reading}.`,
  chartForecastPeak: (reading, when) => `Puncak prakiraan ${reading} pada ${when}.`,
  chartNowLabel: 'Kini',
  chartPeakLabel: (aqi, when) => `Puncak ${aqi} · ${when}`,
  chartKeyHistory: 'Riwayat model',
  chartKeyForecast: 'Prakiraan',
  chartKeyPeak: 'Puncak prakiraan',
  chartEmpty: 'Data per jam untuk kota ini tidak cukup untuk menggambar grafik.',

  citiesHeading: 'Kota',
  country: 'Negara',
  allCountries: 'Semua negara',
  sort: 'Urutkan',
  sortWorst: 'Udara terburuk dulu',
  sortBest: 'Udara terbersih dulu',
  sortName: 'Nama (A–Z)',
  listSummary: (n, country, order) =>
    `${country ? `${n} di ${country}` : `${n} kota`}, ${{ worst: 'udara terburuk dulu', best: 'udara terbersih dulu', name: 'A–Z' }[order]}`,
  noCitiesMatch: 'Tidak ada kota yang cocok dengan filter ini.',
  tableCaption: 'Data terkini per kota',
  windColumn: 'Angin dari',
  peak4Day: 'Puncak 4 hari',
  showAllCities: n => `Tampilkan semua ${n} kota`,
  showFirst: n => `Tampilkan ${n} pertama`,
  views: { label: 'Tampilan kota', list: 'Daftar', map: 'Peta' },
  backToCities: 'Kembali ke daftar kota',
  rightNow: 'Saat ini',

  showing: (city, aqi, category) => `Menampilkan ${city}: AQI AS ${aqi}, ${category}.`,
  showingNoData: city => `Menampilkan ${city}.`,

  aboutHeading: 'Tentang data ini',
  aboutModelBefore: 'Data ini adalah ',
  aboutModelStrong: 'perkiraan model',
  aboutModelAfter:
    ' dari Copernicus Atmosphere Monitoring Service (CAMS), disajikan oleh Open-Meteo pada grid sekitar 45 km. Data ini cukup baik menggambarkan asap regional, tetapi bisa berbeda dari stasiun pemantau di darat, terutama di dekat titik api atau di pusat kota yang padat. Nilai baru diambil sesaat setelah pergantian jam selama halaman terbuka.',
  aboutIndex:
    'Nilai menggunakan Indeks Kualitas Udara (AQI) EPA AS. Indeks nasional dihitung dengan cara berbeda, jadi PSI Singapura, API Malaysia, dan ISPU Indonesia tidak akan sama persis dengan angka ini.',
  sourcesHeading: 'Data dan imbauan resmi',
  sources: {
    sg: 'Singapura: Informasi kabut asap NEA',
    my: 'Malaysia: Indeks Pencemar Udara (APIMS)',
    id: 'Indonesia: Indeks Standar Pencemar Udara (ISPU)',
    th: 'Thailand: Air4Thai',
    asmc: 'ASEAN Specialised Meteorological Centre: kabut asap dan titik panas regional',
    firms: 'NASA FIRMS: peta titik api aktif'
  },
  footerDataBefore: 'Data kualitas udara dan angin dari ',
  footerDataAfter:
    ' (CC BY 4.0), dihasilkan menggunakan informasi Copernicus Atmosphere Monitoring Service. Peta dasar: Natural Earth.',
  footerDisclaimer: 'Bukan imbauan resmi. Ikuti arahan otoritas setempat.',

  quakes: {
    pageTitle: 'Gempa bumi di Asia Tenggara · Haze Watch',
    loading: 'Memuat data gempa…',
    updated: time => `Diperbarui ${time}`,
    loadErrorTitle: 'Tidak dapat memuat data gempa',
    errors: {
      offline: 'Tidak dapat menghubungi layanan gempa USGS. Periksa koneksi Anda lalu coba lagi.',
      rateLimited: 'Layanan gempa USGS sedang membatasi permintaan. Coba lagi dalam beberapa menit.',
      api: detail => `Layanan gempa USGS mengembalikan galat: ${detail}`,
      unexpected: 'Terjadi kesalahan saat memuat data gempa.'
    },

    latestKicker: 'Gempa signifikan terbaru',
    latestHeadline: (mag, place) => `Magnitudo ${mag}, ${place}`,
    latestWhen: (when, ago) => `${when} (${ago})`,
    latestNone: 'Tidak ada gempa signifikan yang ditemukan di kawasan ini',
    latestUnavailable: 'Tidak dapat memuat gempa signifikan terbaru',
    latestShow: 'Lihat di peta',
    seeDetails: 'Lihat detail',
    unknownPlace: 'Lokasi tanpa nama',

    summary: (n, mag, period) =>
      `${n} gempa bermagnitudo ${mag} atau lebih ${
        { month: 'dalam 30 hari terakhir', year: 'dalam setahun terakhir', decade: 'dalam 10 tahun terakhir', century: 'sejak 1900' }[period]
      }`,
    strongest: 'Terkuat:',

    mapTitle: 'Episentrum menurut magnitudo dan kedalaman',
    mapLabel: 'Peta episentrum gempa',
    mapHint: 'Lingkaran yang lebih besar berarti gempa yang lebih kuat. Pilih salah satu untuk detailnya.',
    keyLabel: 'Keterangan peta',
    depthClasses: { shallow: 'Dangkal', intermediate: 'Menengah', deep: 'Dalam' },
    depthRanges: { shallow: 'kurang dari 70 km', intermediate: '70–300 km', deep: '300 km atau lebih' },
    keySignificant: 'Signifikan',
    keyLatest: 'Signifikan terbaru',

    detailKicker: 'Gempa terpilih',
    selectPrompt: 'Pilih gempa di peta atau di daftar untuk melihat detailnya.',
    magnitude: 'Magnitudo',
    magnitudeType: type => `Skala: ${type}`,
    depth: 'Kedalaman',
    depthKm: km => `${km} km`,
    depthWithClass: (km, depthClass) => `${km}, ${depthClass}`,
    time: 'Waktu',
    timeUtc: time => `${time} UTC`,
    epicentre: 'Episentrum',
    latLon: (lat, ns, lon, ew) => `${lat}° ${ns === 'N' ? 'LU' : 'LS'}, ${lon}° ${ew === 'E' ? 'BT' : 'BB'}`,
    significantNote: 'USGS menilai ini sebagai gempa signifikan.',
    pager: 'Perkiraan dampak (PAGER)',
    pagerLevels: {
      green: 'Hijau: sedikit atau tanpa kerusakan',
      yellow: 'Kuning: mungkin ada kerusakan dan korban',
      orange: 'Oranye: kemungkinan besar ada kerusakan dan korban yang signifikan',
      red: 'Merah: kemungkinan ada kerusakan dan korban yang meluas'
    },
    pagerNone: 'Tidak ada perkiraan',
    tsunamiTitle: 'Gempa di wilayah laut',
    tsunamiNote:
      'USGS menandai gempa besar yang terjadi di laut. Tanda ini tidak berarti tsunami terjadi — ikuti pusat peringatan tsunami nasional Anda.',
    felt: 'Laporan dirasakan',
    feltCount: n => `${n} orang melaporkan merasakannya`,
    feltNone: 'Belum ada',
    usgsLink: 'Detail lengkap di halaman peristiwa USGS',
    placeNote: 'Deskripsi lokasi berasal dari USGS, dalam bahasa Inggris.',

    listHeading: 'Gempa bumi',
    period: 'Periode',
    periods: { month: '30 hari terakhir', year: 'Setahun terakhir', decade: '10 tahun terakhir', century: 'Sejak 1900' },
    minMagnitude: 'Magnitudo',
    magnitudeAtLeast: mag => `${mag} atau lebih`,
    sortNewest: 'Terbaru dulu',
    sortStrongest: 'Terkuat dulu',
    showMore: n => `Tampilkan ${n} lagi`,
    shownOf: (shown, total) => `Menampilkan ${shown} dari ${total}`,
    noneMatch: 'Tidak ada gempa yang cocok dengan filter ini.',
    tableCaption: 'Gempa dalam periode yang dipilih',
    place: 'Lokasi',
    feltBy: 'Dirasakan oleh',
    viewLabel: 'Tampilan gempa',
    backToList: 'Kembali ke daftar gempa',
    showing: (mag, place) => `Menampilkan magnitudo ${mag}, ${place}.`,

    aboutHeading: 'Tentang data ini',
    aboutSource:
      'Data gempa berasal dari katalog ComCat milik Survei Geologi Amerika Serikat (USGS), yang menggabungkan laporan dari jaringan seismik di seluruh dunia, termasuk lembaga nasional di kawasan ini. Gempa terbaru direvisi seiring masuknya data, sehingga magnitudo dan lokasinya dapat berubah pada jam-jam pertama. Daftar diperbarui setiap beberapa menit selama halaman terbuka.',
    aboutSignificant:
      'Periode yang lebih pendek mencakup gempa yang lebih kecil: magnitudo 4,5 ke atas untuk 30 hari terakhir, 5 untuk setahun terakhir, 6 untuk 10 tahun, dan 7 sejak 1900. Istilah “signifikan” mengikuti USGS, yang menilai setiap gempa berdasarkan magnitudo, laporan dirasakan, dan perkiraan dampaknya.',
    agenciesHeading: 'Informasi gempa dan tsunami nasional',
    agencies: {
      id: 'Indonesia: peringatan gempa dan tsunami BMKG',
      ph: 'Filipina: informasi gempa PHIVOLCS',
      my: 'Malaysia: info gempa dan tsunami MetMalaysia',
      th: 'Thailand: Divisi Pengamatan Gempa TMD',
      usgsMap: 'USGS: gempa terbaru di seluruh dunia',
      pager: 'USGS PAGER: perkiraan dampak'
    },
    footerData: 'Data gempa: Survei Geologi Amerika Serikat (domain publik). Peta dasar: Natural Earth.',
    footerDisclaimer: 'Bukan layanan peringatan. Dalam keadaan darurat, ikuti lembaga nasional dan pemerintah setempat.'
  },

  categories: {
    good: { label: 'Baik', short: 'Baik', advice: 'Kualitas udara memuaskan. Silakan beraktivitas di luar ruangan seperti biasa.' },
    moderate: {
      label: 'Sedang',
      short: 'Sedang',
      advice:
        'Dapat diterima bagi kebanyakan orang. Jika Anda sangat peka terhadap polusi udara, pertimbangkan untuk mempersingkat atau mengurangi intensitas aktivitas di luar ruangan.'
    },
    sensitive: {
      label: 'Tidak sehat bagi kelompok sensitif',
      short: 'Kelompok sensitif',
      advice:
        'Anak-anak, lansia, ibu hamil, dan penderita penyakit jantung atau paru-paru sebaiknya mengurangi aktivitas luar ruangan yang lama atau berat.'
    },
    unhealthy: {
      label: 'Tidak sehat',
      short: 'Tidak sehat',
      advice:
        'Semua orang sebaiknya mengurangi aktivitas luar ruangan yang lama atau berat; kelompok sensitif sebaiknya menghindarinya. Pakai masker N95 yang pas jika harus lama di luar ruangan.'
    },
    'very-unhealthy': {
      label: 'Sangat tidak sehat',
      short: 'Sangat tidak sehat',
      advice:
        'Semua orang sebaiknya menghindari aktivitas luar ruangan yang lama atau berat. Kelompok sensitif sebaiknya tetap di dalam ruangan dengan jendela tertutup dan, bila memungkinkan, menyalakan pembersih udara.'
    },
    hazardous: {
      label: 'Berbahaya',
      short: 'Berbahaya',
      advice:
        'Semua orang sebaiknya menghindari semua aktivitas fisik di luar ruangan dan tetap di dalam ruangan dengan jendela tertutup. Ikuti saran otoritas kesehatan setempat.'
    }
  },
  hazeLevels: { clear: 'Cerah', light: 'Kabut asap tipis', hazy: 'Berkabut asap', thick: 'Kabut asap tebal' },
  compass: { N: 'utara', NE: 'timur laut', E: 'timur', SE: 'tenggara', S: 'selatan', SW: 'barat daya', W: 'barat', NW: 'barat laut' },
  placeWithArea: (area, country) => `${area}, ${country}`,
  cityState: 'Negara kota',
  countries: {
    BN: 'Brunei',
    KH: 'Kamboja',
    ID: 'Indonesia',
    LA: 'Laos',
    MY: 'Malaysia',
    MM: 'Myanmar',
    PH: 'Filipina',
    SG: 'Singapura',
    TH: 'Thailand',
    TL: 'Timor Leste',
    VN: 'Vietnam'
  },
  areas: {
    Penang: 'Penang',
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
    singapore: 'Singapura',
    melaka: 'Malaka'
  }
};
