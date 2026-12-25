import type { Messages } from './en';

/** Tiếng Việt */
export const vi: Messages = {
  appName: 'Haze Watch',
  pageTitle: 'Haze Watch · Chất lượng không khí Đông Nam Á',
  cityPageTitle: (city, aqi, category) => `${city}: AQI Mỹ ${aqi} (${category}) · Haze Watch`,
  skipToContent: 'Chuyển đến nội dung chính',
  language: 'Ngôn ngữ',
  nav: { label: 'Mục', haze: 'Chất lượng không khí', quakes: 'Động đất' },
  refresh: 'Làm mới',
  dataFor: 'Dữ liệu lúc',
  checked: time => `kiểm tra lúc ${time}`,
  loadingReadings: 'Đang tải số liệu…',
  tryAgain: 'Thử lại',
  noData: 'Không có dữ liệu',

  loadErrorTitle: 'Không tải được số liệu mới',
  showingReadingsFor: time => `Đang hiển thị số liệu lúc ${time}.`,
  errors: {
    offline: 'Không kết nối được dịch vụ chất lượng không khí. Hãy kiểm tra kết nối rồi thử lại.',
    rateLimited: 'Dịch vụ chất lượng không khí đang giới hạn số yêu cầu. Hãy thử lại sau vài phút.',
    api: detail => `Dịch vụ chất lượng không khí báo lỗi: ${detail}`,
    unexpected: 'Đã xảy ra lỗi khi tải dữ liệu chất lượng không khí.'
  },

  worstRightNow: 'Tệ nhất hiện nay:',
  loadingOverview: cities => `Đang tải số liệu mới nhất cho ${cities} thành phố…`,
  readingsUnavailable: 'Hiện không có số liệu chất lượng không khí',
  headlineNone: 'Hiện chưa có số liệu',
  headlineUnhealthy: (n, total) => `Không khí có hại ở ${n}/${total} thành phố`,
  headlineSensitive: (n, total) => `Có hại cho nhóm nhạy cảm ở ${n}/${total} thành phố`,
  headlineClear: total => `Không khí tốt hoặc trung bình ở cả ${total} thành phố`,
  legendLabel: 'Số thành phố trong mỗi mức AQI Mỹ',
  cityCount: () => ' thành phố',

  mapTitle: 'AQI Mỹ theo thành phố',
  mapLabel: 'Bản đồ AQI Mỹ theo thành phố',
  mapLoading: 'Đang tải bản đồ…',
  mapHint: 'Chọn một thành phố để xem số liệu và dự báo 4 ngày.',
  mapHintPins: 'Điểm đánh dấu cho biết AQI Mỹ. Chọn một điểm để xem chi tiết và dự báo 4 ngày.',
  mapAttribution: 'Bản đồ nền',

  modelEstimate: time =>
    `Ước tính theo mô hình lúc ${time}. AQI lấy trung bình bụi mịn trong 24 giờ qua nên có thể vẫn cao một thời gian sau khi không khí đã sạch hơn.`,
  healthAdvice: 'Khuyến nghị sức khỏe',
  pm25ThisHour: 'PM2.5 giờ này',
  whoGuideline: value => `Ngưỡng hướng dẫn 24 giờ của WHO: ${value}`,
  haze: 'Khói mù',
  aerosolOpticalDepth: value => `Độ sâu quang học sol khí ${value}`,
  wind: 'Gió',
  windNote: 'Mũi tên chỉ hướng khói đang trôi',
  windUnavailable: 'Không có',
  windCalm: 'Lặng gió',
  windFrom: (kmh, direction) => `${kmh} km/h, hướng ${direction}`,
  windShort: (kmh, direction) => `${kmh} km/h ${direction}`,
  ozone: 'Ozon',
  carbonMonoxide: 'Cacbon monoxit',
  noReading: 'Hiện chưa có số liệu cho thành phố này.',

  dailyOutlook: 'Xu hướng theo ngày',
  localTimeIn: city => `giờ địa phương ${city}`,
  day: 'Ngày',
  peakUsAqi: 'AQI Mỹ cao nhất',
  peakPm25: 'PM2.5 cao nhất',
  today: 'Hôm nay',
  tomorrow: 'Ngày mai',
  forecastError: 'Không tải được dự báo',

  chartTitle: 'AQI Mỹ theo giờ',
  chartTitleIn: city => `AQI Mỹ theo giờ tại ${city}`,
  chartRange: '2 ngày qua và dự báo 4 ngày tới.',
  chartAriaTitle: 'Biểu đồ AQI Mỹ theo giờ.',
  chartNow: reading => `Hiện tại ${reading}.`,
  chartForecastPeak: (reading, when) => `Đỉnh dự báo ${reading} vào ${when}.`,
  chartNowLabel: 'Bây giờ',
  chartPeakLabel: (aqi, when) => `Đỉnh ${aqi} · ${when}`,
  chartKeyHistory: 'Số liệu mô hình đã qua',
  chartKeyForecast: 'Dự báo',
  chartKeyPeak: 'Đỉnh dự báo',
  chartEmpty: 'Không đủ dữ liệu theo giờ để vẽ biểu đồ cho thành phố này.',

  citiesHeading: 'Thành phố',
  country: 'Quốc gia',
  allCountries: 'Tất cả quốc gia',
  sort: 'Sắp xếp',
  sortWorst: 'Không khí tệ nhất trước',
  sortBest: 'Không khí sạch nhất trước',
  sortName: 'Tên (A–Z)',
  listSummary: (n, country, order) =>
    `${country ? `${n} thành phố ở ${country}` : `${n} thành phố`}, ${{ worst: 'không khí tệ nhất trước', best: 'không khí sạch nhất trước', name: 'A–Z' }[order]}`,
  noCitiesMatch: 'Không có thành phố nào phù hợp với bộ lọc này.',
  tableCaption: 'Số liệu hiện tại theo thành phố',
  windColumn: 'Hướng gió',
  peak4Day: 'Cao nhất trong 4 ngày',
  showAllCities: n => `Hiện tất cả ${n} thành phố`,
  showFirst: n => `Hiện ${n} mục đầu`,
  views: { label: 'Kiểu xem thành phố', list: 'Danh sách', map: 'Bản đồ' },
  backToCities: 'Quay lại danh sách thành phố',
  rightNow: 'Hiện tại',

  showing: (city, aqi, category) => `Đang hiển thị ${city}: AQI Mỹ ${aqi}, ${category}.`,
  showingNoData: city => `Đang hiển thị ${city}.`,

  aboutHeading: 'Về dữ liệu này',
  aboutModelBefore: 'Các số liệu là ',
  aboutModelStrong: 'ước tính theo mô hình',
  aboutModelAfter:
    ' của Dịch vụ Giám sát Khí quyển Copernicus (CAMS), do Open-Meteo cung cấp trên lưới khoảng 45 km. Số liệu phản ánh tốt khói trên phạm vi khu vực nhưng có thể khác với trạm quan trắc mặt đất, nhất là gần điểm cháy hoặc ở trung tâm đô thị đông đúc. Khi trang đang mở, số liệu mới được lấy ngay sau mỗi giờ.',
  aboutIndex:
    'Các giá trị dùng Chỉ số chất lượng không khí (AQI) của EPA Hoa Kỳ. Chỉ số của từng quốc gia được tính khác nhau, nên PSI của Singapore, API của Malaysia và ISPU của Indonesia sẽ không khớp hoàn toàn với các con số này.',
  sourcesHeading: 'Số liệu và khuyến cáo chính thức',
  sources: {
    sg: 'Singapore: Thông tin khói mù của NEA',
    my: 'Malaysia: Chỉ số ô nhiễm không khí (APIMS)',
    id: 'Indonesia: Chỉ số tiêu chuẩn ô nhiễm không khí (ISPU)',
    th: 'Thái Lan: Air4Thai',
    asmc: 'Trung tâm Khí tượng Chuyên ngành ASEAN: khói mù và điểm nóng trong khu vực',
    firms: 'NASA FIRMS: bản đồ điểm cháy'
  },
  footerDataBefore: 'Dữ liệu chất lượng không khí và gió từ ',
  footerDataAfter:
    ' (CC BY 4.0), tạo từ thông tin của Dịch vụ Giám sát Khí quyển Copernicus. Bản đồ nền: Natural Earth.',
  footerDisclaimer: 'Đây không phải khuyến cáo chính thức. Hãy làm theo hướng dẫn của chính quyền địa phương.',

  quakes: {
    pageTitle: 'Động đất ở Đông Nam Á · Haze Watch',
    loading: 'Đang tải dữ liệu động đất…',
    updated: time => `Cập nhật ${time}`,
    loadErrorTitle: 'Không tải được dữ liệu động đất',
    errors: {
      offline: 'Không kết nối được dịch vụ động đất của USGS. Hãy kiểm tra kết nối rồi thử lại.',
      rateLimited: 'Dịch vụ động đất của USGS đang giới hạn yêu cầu. Hãy thử lại sau vài phút.',
      api: detail => `Dịch vụ động đất của USGS báo lỗi: ${detail}`,
      unexpected: 'Đã xảy ra lỗi khi tải dữ liệu động đất.'
    },

    latestKicker: 'Trận động đất đáng kể gần nhất',
    latestHeadline: (mag, place) => `Độ lớn ${mag}, ${place}`,
    latestWhen: (when, ago) => `${when} (${ago})`,
    latestNone: 'Không tìm thấy trận động đất đáng kể nào trong khu vực',
    latestUnavailable: 'Không tải được trận động đất đáng kể gần nhất',
    latestShow: 'Xem trên bản đồ',
    seeDetails: 'Xem chi tiết',
    unknownPlace: 'Vị trí chưa có tên',

    summary: (n, mag, period) =>
      `${n} trận động đất có độ lớn từ ${mag} trở lên ${
        { month: 'trong 30 ngày qua', year: 'trong một năm qua', decade: 'trong 10 năm qua', century: 'kể từ năm 1900' }[period]
      }`,
    strongest: 'Mạnh nhất:',

    mapTitle: 'Tâm chấn theo độ lớn và độ sâu',
    mapLabel: 'Bản đồ tâm chấn động đất',
    mapHint: 'Vòng tròn càng lớn thì động đất càng mạnh. Chọn một vòng tròn để xem chi tiết.',
    keyLabel: 'Chú giải bản đồ',
    depthClasses: { shallow: 'Nông', intermediate: 'Trung bình', deep: 'Sâu' },
    depthRanges: { shallow: 'dưới 70 km', intermediate: '70–300 km', deep: 'từ 300 km trở lên' },
    keySignificant: 'Đáng kể',
    keyLatest: 'Đáng kể gần nhất',

    detailKicker: 'Trận động đất đã chọn',
    selectPrompt: 'Chọn một trận động đất trên bản đồ hoặc trong danh sách để xem chi tiết.',
    magnitude: 'Độ lớn',
    magnitudeType: type => `Thang đo: ${type}`,
    depth: 'Độ sâu',
    depthKm: km => `${km} km`,
    depthWithClass: (km, depthClass) => `${km}, ${depthClass}`,
    time: 'Thời gian',
    timeUtc: time => `${time} UTC`,
    epicentre: 'Tâm chấn',
    latLon: (lat, ns, lon, ew) => `${lat}° ${ns === 'N' ? 'B' : 'N'}, ${lon}° ${ew === 'E' ? 'Đ' : 'T'}`,
    significantNote: 'USGS xếp đây là trận động đất đáng kể.',
    pager: 'Ước tính tác động (PAGER)',
    pagerLevels: {
      green: 'Xanh lá: dự kiến ít hoặc không có thiệt hại',
      yellow: 'Vàng: có thể có một số thiệt hại và thương vong',
      orange: 'Cam: nhiều khả năng có thiệt hại và thương vong đáng kể',
      red: 'Đỏ: rất có thể có thiệt hại và thương vong trên diện rộng'
    },
    pagerNone: 'Chưa có ước tính',
    tsunamiTitle: 'Động đất ở vùng biển',
    tsunamiNote:
      'USGS đánh dấu các trận động đất lớn xảy ra trên biển. Dấu này không có nghĩa là đã xảy ra sóng thần — hãy theo dõi trung tâm cảnh báo sóng thần quốc gia.',
    felt: 'Báo cáo cảm nhận',
    feltCount: n => `${n} người báo đã cảm nhận được`,
    feltNone: 'Chưa có',
    usgsLink: 'Xem đầy đủ trên trang sự kiện của USGS',
    placeNote: 'Mô tả vị trí lấy từ USGS, bằng tiếng Anh.',

    listHeading: 'Động đất',
    period: 'Khoảng thời gian',
    periods: { month: '30 ngày qua', year: 'Một năm qua', decade: '10 năm qua', century: 'Từ năm 1900' },
    minMagnitude: 'Độ lớn',
    magnitudeAtLeast: mag => `Từ ${mag} trở lên`,
    sortNewest: 'Mới nhất trước',
    sortStrongest: 'Mạnh nhất trước',
    showMore: n => `Hiển thị thêm ${n}`,
    shownOf: (shown, total) => `Đang hiển thị ${shown} trên ${total}`,
    noneMatch: 'Không có trận động đất nào khớp với bộ lọc này.',
    tableCaption: 'Động đất trong khoảng thời gian đã chọn',
    place: 'Vị trí',
    feltBy: 'Số người cảm nhận',
    viewLabel: 'Kiểu xem động đất',
    backToList: 'Quay lại danh sách động đất',
    showing: (mag, place) => `Đang hiển thị độ lớn ${mag}, ${place}.`,

    aboutHeading: 'Về dữ liệu này',
    aboutSource:
      'Dữ liệu động đất lấy từ danh mục ComCat của Cục Khảo sát Địa chất Hoa Kỳ (USGS), tổng hợp báo cáo từ các mạng lưới địa chấn trên toàn thế giới, bao gồm các cơ quan quốc gia trong khu vực. Các trận gần đây được điều chỉnh khi có thêm dữ liệu, nên độ lớn và vị trí có thể thay đổi trong vài giờ đầu. Danh sách tự làm mới vài phút một lần khi trang đang mở.',
    aboutSignificant:
      'Khoảng thời gian càng ngắn thì càng bao gồm các trận nhỏ hơn: độ lớn từ 4,5 cho 30 ngày qua, 5 cho một năm qua, 6 cho 10 năm và 7 kể từ năm 1900. “Đáng kể” theo tiêu chí của USGS, chấm điểm mỗi trận dựa trên độ lớn, báo cáo cảm nhận và tác động ước tính.',
    agenciesHeading: 'Thông tin động đất và sóng thần của các quốc gia',
    agencies: {
      id: 'Indonesia: cảnh báo động đất và sóng thần của BMKG',
      ph: 'Philippines: thông tin động đất của PHIVOLCS',
      my: 'Malaysia: thông tin động đất và sóng thần của MetMalaysia',
      th: 'Thái Lan: Phòng Quan trắc Động đất TMD',
      usgsMap: 'USGS: động đất mới nhất trên thế giới',
      pager: 'USGS PAGER: ước tính tác động'
    },
    footerData: 'Dữ liệu động đất: Cục Khảo sát Địa chất Hoa Kỳ (phạm vi công cộng). Bản đồ nền: Natural Earth.',
    footerDisclaimer: 'Đây không phải dịch vụ cảnh báo. Trong tình huống khẩn cấp, hãy làm theo hướng dẫn của cơ quan quốc gia và chính quyền địa phương.'
  },

  categories: {
    good: { label: 'Tốt', short: 'Tốt', advice: 'Chất lượng không khí tốt. Bạn có thể hoạt động ngoài trời như bình thường.' },
    moderate: {
      label: 'Trung bình',
      short: 'Trung bình',
      advice:
        'Chấp nhận được với hầu hết mọi người. Nếu bạn đặc biệt nhạy cảm với ô nhiễm không khí, hãy cân nhắc rút ngắn hoặc giảm cường độ hoạt động ngoài trời.'
    },
    sensitive: {
      label: 'Có hại cho nhóm nhạy cảm',
      short: 'Nhóm nhạy cảm',
      advice: 'Trẻ em, người cao tuổi, phụ nữ mang thai và người có bệnh tim hoặc phổi nên hạn chế hoạt động ngoài trời kéo dài hoặc gắng sức.'
    },
    unhealthy: {
      label: 'Có hại cho sức khỏe',
      short: 'Có hại',
      advice:
        'Mọi người nên hạn chế hoạt động ngoài trời kéo dài hoặc gắng sức; nhóm nhạy cảm nên tránh. Đeo khẩu trang N95 vừa khít nếu phải ở ngoài trời lâu.'
    },
    'very-unhealthy': {
      label: 'Rất có hại cho sức khỏe',
      short: 'Rất có hại',
      advice:
        'Mọi người nên tránh hoạt động ngoài trời kéo dài hoặc gắng sức. Nhóm nhạy cảm nên ở trong nhà, đóng cửa sổ và bật máy lọc không khí nếu có.'
    },
    hazardous: {
      label: 'Nguy hại',
      short: 'Nguy hại',
      advice:
        'Mọi người nên tránh mọi hoạt động thể chất ngoài trời, ở trong nhà và đóng cửa sổ. Làm theo khuyến cáo của cơ quan y tế địa phương.'
    }
  },
  hazeLevels: { clear: 'Trong', light: 'Khói mù nhẹ', hazy: 'Có khói mù', thick: 'Khói mù dày' },
  compass: { N: 'Bắc', NE: 'Đông Bắc', E: 'Đông', SE: 'Đông Nam', S: 'Nam', SW: 'Tây Nam', W: 'Tây', NW: 'Tây Bắc' },
  placeWithArea: (area, country) => `${area}, ${country}`,
  cityState: 'Thành bang',
  countries: {
    BN: 'Brunei',
    KH: 'Campuchia',
    ID: 'Indonesia',
    LA: 'Lào',
    MY: 'Malaysia',
    MM: 'Myanmar',
    PH: 'Philippines',
    SG: 'Singapore',
    TH: 'Thái Lan',
    TL: 'Đông Timor',
    VN: 'Việt Nam'
  },
  areas: {
    'East Java': 'Đông Java',
    'North Sumatra': 'Bắc Sumatra',
    'Riau Islands': 'Quần đảo Riau',
    'South Sumatra': 'Nam Sumatra',
    'West Kalimantan': 'Tây Kalimantan',
    'Central Kalimantan': 'Trung Kalimantan',
    'South Kalimantan': 'Nam Kalimantan',
    'East Kalimantan': 'Đông Kalimantan'
  },
  cityNames: {
    hanoi: 'Hà Nội',
    'ho-chi-minh-city': 'TP. Hồ Chí Minh',
    bangkok: 'Băng Cốc',
    'phnom-penh': 'Phnôm Pênh',
    'siem-reap': 'Xiêm Riệp',
    vientiane: 'Viêng Chăn',
    'luang-prabang': 'Luông Pha Băng'
  }
};
