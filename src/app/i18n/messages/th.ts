import type { Messages } from './en';

/** ไทย */
export const th: Messages = {
  appName: 'Haze Watch',
  pageTitle: 'Haze Watch · คุณภาพอากาศเอเชียตะวันออกเฉียงใต้',
  cityPageTitle: (city, aqi, category) => `${city}: US AQI ${aqi} (${category}) · Haze Watch`,
  skipToContent: 'ข้ามไปยังเนื้อหาหลัก',
  language: 'ภาษา',
  nav: { label: 'หมวด', haze: 'คุณภาพอากาศ', quakes: 'แผ่นดินไหว' },
  refresh: 'รีเฟรช',
  dataFor: 'ข้อมูลเวลา',
  checked: time => `ตรวจสอบเมื่อ ${time}`,
  loadingReadings: 'กำลังโหลดค่าตรวจวัด…',
  tryAgain: 'ลองอีกครั้ง',
  noData: 'ไม่มีข้อมูล',

  loadErrorTitle: 'โหลดค่าล่าสุดไม่สำเร็จ',
  showingReadingsFor: time => `กำลังแสดงค่าของเวลา ${time}`,
  errors: {
    offline: 'เชื่อมต่อบริการคุณภาพอากาศไม่ได้ โปรดตรวจสอบการเชื่อมต่อแล้วลองอีกครั้ง',
    rateLimited: 'บริการคุณภาพอากาศกำลังจำกัดจำนวนคำขอ โปรดลองใหม่ในอีกไม่กี่นาที',
    api: detail => `บริการคุณภาพอากาศแจ้งข้อผิดพลาด: ${detail}`,
    unexpected: 'เกิดข้อผิดพลาดขณะโหลดข้อมูลคุณภาพอากาศ'
  },

  worstRightNow: 'แย่ที่สุดขณะนี้:',
  loadingOverview: cities => `กำลังโหลดค่าล่าสุดของ ${cities} เมือง…`,
  readingsUnavailable: 'ไม่มีข้อมูลคุณภาพอากาศในขณะนี้',
  headlineNone: 'ยังไม่มีค่าตรวจวัดในขณะนี้',
  headlineUnhealthy: (n, total) => `อากาศมีผลต่อสุขภาพใน ${n} จาก ${total} เมือง`,
  headlineSensitive: (n, total) => `อากาศมีผลต่อกลุ่มเสี่ยงใน ${n} จาก ${total} เมือง`,
  headlineClear: total => `อากาศดีหรือปานกลางทั้ง ${total} เมือง`,
  legendLabel: 'จำนวนเมืองในแต่ละระดับ US AQI',
  cityCount: () => ' เมือง',

  mapTitle: 'US AQI รายเมือง',
  mapLabel: 'แผนที่ US AQI รายเมือง',
  mapLoading: 'กำลังโหลดแผนที่…',
  mapHint: 'เลือกเมืองเพื่อดูค่าปัจจุบันและพยากรณ์ 4 วัน',
  mapHintPins: 'หมุดแสดงค่า US AQI เลือกหมุดเพื่อดูรายละเอียดและพยากรณ์ 4 วัน',
  mapAttribution: 'แผนที่ฐาน',

  modelEstimate: time =>
    `ค่าประมาณจากแบบจำลองสำหรับ ${time} ค่า AQI คำนวณจากค่าเฉลี่ยฝุ่นละอองใน 24 ชั่วโมงที่ผ่านมา จึงอาจยังสูงอยู่ระยะหนึ่งหลังอากาศดีขึ้น`,
  healthAdvice: 'คำแนะนำด้านสุขภาพ',
  pm25ThisHour: 'PM2.5 ชั่วโมงนี้',
  whoGuideline: value => `ค่าแนะนำ 24 ชั่วโมงของ WHO: ${value}`,
  haze: 'หมอกควัน',
  aerosolOpticalDepth: value => `ความลึกเชิงแสงของละอองลอย ${value}`,
  wind: 'ลม',
  windNote: 'ลูกศรแสดงทิศที่ควันกำลังลอยไป',
  windUnavailable: 'ไม่มีข้อมูล',
  windCalm: 'ลมสงบ',
  windFrom: (kmh, direction) => `${kmh} กม./ชม. จากทิศ${direction}`,
  windShort: (kmh, direction) => `${kmh} กม./ชม. ${direction}`,
  ozone: 'โอโซน',
  carbonMonoxide: 'คาร์บอนมอนอกไซด์',
  noReading: 'ขณะนี้ไม่มีค่าตรวจวัดของเมืองนี้',

  dailyOutlook: 'แนวโน้มรายวัน',
  localTimeIn: city => `เวลาท้องถิ่น${city}`,
  day: 'วัน',
  peakUsAqi: 'US AQI สูงสุด',
  peakPm25: 'PM2.5 สูงสุด',
  today: 'วันนี้',
  tomorrow: 'พรุ่งนี้',
  forecastError: 'โหลดพยากรณ์ไม่สำเร็จ',

  chartTitle: 'US AQI รายชั่วโมง',
  chartTitleIn: city => `US AQI รายชั่วโมงใน${city}`,
  chartRange: 'ย้อนหลัง 2 วันและพยากรณ์ 4 วัน',
  chartAriaTitle: 'แผนภูมิ US AQI รายชั่วโมง',
  chartNow: reading => `ขณะนี้ ${reading}`,
  chartForecastPeak: (reading, when) => `ค่าสูงสุดที่พยากรณ์ ${reading} เมื่อ ${when}`,
  chartNowLabel: 'ตอนนี้',
  chartPeakLabel: (aqi, when) => `สูงสุด ${aqi} · ${when}`,
  chartKeyHistory: 'ค่าย้อนหลังจากแบบจำลอง',
  chartKeyForecast: 'พยากรณ์',
  chartKeyPeak: 'ค่าสูงสุดที่พยากรณ์',
  chartEmpty: 'ข้อมูลรายชั่วโมงของเมืองนี้ไม่เพียงพอสำหรับวาดแผนภูมิ',

  citiesHeading: 'เมือง',
  country: 'ประเทศ',
  allCountries: 'ทุกประเทศ',
  sort: 'เรียงลำดับ',
  sortWorst: 'อากาศแย่ที่สุดก่อน',
  sortBest: 'อากาศดีที่สุดก่อน',
  sortName: 'ชื่อ (ก–ฮ)',
  listSummary: (n, country, order) =>
    `${country ? `${n} เมืองใน${country}` : `${n} เมือง`} · ${{ worst: 'อากาศแย่ที่สุดก่อน', best: 'อากาศดีที่สุดก่อน', name: 'เรียงตามชื่อ' }[order]}`,
  noCitiesMatch: 'ไม่มีเมืองที่ตรงกับตัวกรองนี้',
  tableCaption: 'ค่าปัจจุบันรายเมือง',
  windColumn: 'ลมจากทิศ',
  peak4Day: 'สูงสุดใน 4 วัน',
  showAllCities: n => `แสดงทั้งหมด ${n} เมือง`,
  showFirst: n => `แสดง ${n} รายการแรก`,
  views: { label: 'มุมมองเมือง', list: 'รายการ', map: 'แผนที่' },
  backToCities: 'กลับไปที่รายการเมือง',
  rightNow: 'ขณะนี้',

  showing: (city, aqi, category) => `กำลังแสดง${city}: US AQI ${aqi} ระดับ${category}`,
  showingNoData: city => `กำลังแสดง${city}`,

  aboutHeading: 'เกี่ยวกับข้อมูลนี้',
  aboutModelBefore: 'ค่าที่แสดงเป็น',
  aboutModelStrong: 'ค่าประมาณจากแบบจำลอง',
  aboutModelAfter:
    'ของ Copernicus Atmosphere Monitoring Service (CAMS) ให้บริการโดย Open-Meteo บนตารางกริดขนาดประมาณ 45 กม. แสดงภาพควันระดับภูมิภาคได้ดี แต่อาจต่างจากสถานีตรวจวัดภาคพื้นดิน โดยเฉพาะใกล้จุดไฟหรือในใจกลางเมืองที่หนาแน่น ระหว่างที่เปิดหน้านี้ ระบบจะดึงค่าใหม่หลังต้นชั่วโมงไม่นาน',
  aboutIndex:
    'ค่าที่แสดงใช้ดัชนีคุณภาพอากาศของ EPA สหรัฐฯ ดัชนีของแต่ละประเทศคำนวณต่างกัน ค่า PSI ของสิงคโปร์ API ของมาเลเซีย และ ISPU ของอินโดนีเซียจึงไม่ตรงกับตัวเลขเหล่านี้ทุกประการ',
  sourcesHeading: 'ค่าตรวจวัดและประกาศอย่างเป็นทางการ',
  sources: {
    sg: 'สิงคโปร์: ข้อมูลหมอกควันจาก NEA',
    my: 'มาเลเซีย: ดัชนีมลพิษทางอากาศ (APIMS)',
    id: 'อินโดนีเซีย: ดัชนีมาตรฐานมลพิษทางอากาศ (ISPU)',
    th: 'ไทย: Air4Thai',
    asmc: 'ศูนย์อุตุนิยมวิทยาเฉพาะทางอาเซียน: หมอกควันและจุดความร้อนในภูมิภาค',
    firms: 'NASA FIRMS: แผนที่จุดไฟ'
  },
  footerDataBefore: 'ข้อมูลคุณภาพอากาศและลมจาก ',
  footerDataAfter:
    ' (CC BY 4.0) สร้างโดยใช้ข้อมูลของ Copernicus Atmosphere Monitoring Service แผนที่ฐาน: Natural Earth',
  footerDisclaimer: 'ไม่ใช่ประกาศอย่างเป็นทางการ โปรดปฏิบัติตามคำแนะนำของหน่วยงานในพื้นที่',

  quakes: {
    pageTitle: 'แผ่นดินไหวในเอเชียตะวันออกเฉียงใต้ · Haze Watch',
    loading: 'กำลังโหลดข้อมูลแผ่นดินไหว…',
    updated: time => `อัปเดต ${time}`,
    loadErrorTitle: 'โหลดข้อมูลแผ่นดินไหวไม่ได้',
    errors: {
      offline: 'ไม่สามารถเชื่อมต่อบริการข้อมูลแผ่นดินไหวของ USGS ได้ ตรวจสอบการเชื่อมต่อแล้วลองอีกครั้ง',
      rateLimited: 'บริการข้อมูลแผ่นดินไหวของ USGS กำลังจำกัดคำขอ โปรดลองอีกครั้งในอีกไม่กี่นาที',
      api: detail => `บริการข้อมูลแผ่นดินไหวของ USGS แจ้งข้อผิดพลาด: ${detail}`,
      unexpected: 'เกิดข้อผิดพลาดขณะโหลดข้อมูลแผ่นดินไหว'
    },

    latestKicker: 'แผ่นดินไหวสำคัญครั้งล่าสุด',
    latestHeadline: (mag, place) => `ขนาด ${mag}, ${place}`,
    latestWhen: (when, ago) => `${when} (${ago})`,
    latestNone: 'ไม่พบแผ่นดินไหวสำคัญในภูมิภาคนี้',
    latestUnavailable: 'โหลดแผ่นดินไหวสำคัญครั้งล่าสุดไม่ได้',
    latestShow: 'ดูบนแผนที่',
    seeDetails: 'ดูรายละเอียด',
    unknownPlace: 'ไม่มีชื่อสถานที่',

    summary: (n, mag, period) =>
      `แผ่นดินไหวขนาด ${mag} ขึ้นไป ${n} ครั้ง${
        { month: 'ในช่วง 30 วันที่ผ่านมา', year: 'ในช่วงหนึ่งปีที่ผ่านมา', decade: 'ในช่วง 10 ปีที่ผ่านมา', century: 'ตั้งแต่ ค.ศ. 1900' }[period]
      }`,
    strongest: 'รุนแรงที่สุด:',

    mapTitle: 'จุดศูนย์กลางตามขนาดและความลึก',
    mapLabel: 'แผนที่จุดศูนย์กลางแผ่นดินไหว',
    mapHint: 'วงกลมที่ใหญ่กว่าหมายถึงแผ่นดินไหวที่รุนแรงกว่า เลือกวงกลมเพื่อดูรายละเอียด',
    keyLabel: 'คำอธิบายแผนที่',
    depthClasses: { shallow: 'ตื้น', intermediate: 'ปานกลาง', deep: 'ลึก' },
    depthRanges: { shallow: 'น้อยกว่า 70 กม.', intermediate: '70–300 กม.', deep: '300 กม. ขึ้นไป' },
    keySignificant: 'สำคัญ',
    keyLatest: 'สำคัญครั้งล่าสุด',

    detailKicker: 'แผ่นดินไหวที่เลือก',
    selectPrompt: 'เลือกแผ่นดินไหวบนแผนที่หรือในรายการเพื่อดูรายละเอียด',
    magnitude: 'ขนาด',
    magnitudeType: type => `มาตรา: ${type}`,
    depth: 'ความลึก',
    depthKm: km => `${km} กม.`,
    depthWithClass: (km, depthClass) => `${km} (${depthClass})`,
    time: 'เวลา',
    timeUtc: time => `${time} UTC`,
    epicentre: 'จุดศูนย์กลาง',
    latLon: (lat, ns, lon, ew) =>
      `ละติจูด ${lat}° ${ns === 'N' ? 'เหนือ' : 'ใต้'}, ลองจิจูด ${lon}° ${ew === 'E' ? 'ตะวันออก' : 'ตะวันตก'}`,
    significantNote: 'USGS จัดให้เป็นแผ่นดินไหวสำคัญ',
    pager: 'การประเมินผลกระทบ (PAGER)',
    pagerLevels: {
      green: 'เขียว: คาดว่าเสียหายน้อยหรือไม่มีเลย',
      yellow: 'เหลือง: อาจมีความเสียหายและผู้บาดเจ็บบ้าง',
      orange: 'ส้ม: มีแนวโน้มเสียหายและมีผู้บาดเจ็บล้มตายมาก',
      red: 'แดง: น่าจะเสียหายและมีผู้บาดเจ็บล้มตายเป็นวงกว้าง'
    },
    pagerNone: 'ไม่มีการประเมิน',
    tsunamiTitle: 'แผ่นดินไหวในทะเล',
    tsunamiNote:
      'USGS ทำเครื่องหมายแผ่นดินไหวขนาดใหญ่ที่เกิดในทะเล เครื่องหมายนี้ไม่ได้หมายความว่าเกิดสึนามิ ให้ติดตามศูนย์เตือนภัยสึนามิของประเทศคุณ',
    felt: 'รายงานการรับรู้',
    feltCount: n => `${n} คนรายงานว่ารู้สึกได้`,
    feltNone: 'ยังไม่มี',
    usgsLink: 'ดูรายละเอียดทั้งหมดในหน้าเหตุการณ์ของ USGS',
    placeNote: 'คำอธิบายสถานที่มาจาก USGS เป็นภาษาอังกฤษ',

    listHeading: 'แผ่นดินไหว',
    period: 'ช่วงเวลา',
    periods: { month: '30 วันที่ผ่านมา', year: 'หนึ่งปีที่ผ่านมา', decade: '10 ปีที่ผ่านมา', century: 'ตั้งแต่ ค.ศ. 1900' },
    minMagnitude: 'ขนาด',
    magnitudeAtLeast: mag => `${mag} ขึ้นไป`,
    sortNewest: 'ล่าสุดก่อน',
    sortStrongest: 'รุนแรงที่สุดก่อน',
    showMore: n => `แสดงเพิ่มอีก ${n} รายการ`,
    shownOf: (shown, total) => `แสดง ${shown} จาก ${total} รายการ`,
    noneMatch: 'ไม่มีแผ่นดินไหวที่ตรงกับตัวกรองนี้',
    tableCaption: 'แผ่นดินไหวในช่วงเวลาที่เลือก',
    place: 'สถานที่',
    feltBy: 'ผู้รู้สึกได้',
    viewLabel: 'มุมมองแผ่นดินไหว',
    backToList: 'กลับไปที่รายการแผ่นดินไหว',
    showing: (mag, place) => `กำลังแสดงแผ่นดินไหวขนาด ${mag} ${place}`,

    aboutHeading: 'เกี่ยวกับข้อมูลนี้',
    aboutSource:
      'ข้อมูลแผ่นดินไหวมาจากแคตตาล็อก ComCat ของสำนักงานสำรวจธรณีวิทยาสหรัฐฯ (USGS) ซึ่งรวบรวมรายงานจากเครือข่ายตรวจวัดแผ่นดินไหวทั่วโลก รวมถึงหน่วยงานระดับชาติในภูมิภาคนี้ เหตุการณ์ล่าสุดจะได้รับการปรับแก้เมื่อมีข้อมูลเพิ่มเติม ขนาดและตำแหน่งจึงอาจเปลี่ยนแปลงในช่วงไม่กี่ชั่วโมงแรก รายการจะรีเฟรชทุกไม่กี่นาทีขณะเปิดหน้านี้',
    aboutSignificant:
      'ช่วงเวลาที่สั้นกว่าจะรวมแผ่นดินไหวที่เล็กกว่า: ขนาด 4.5 ขึ้นไปสำหรับ 30 วันที่ผ่านมา 5 สำหรับหนึ่งปี 6 สำหรับ 10 ปี และ 7 ตั้งแต่ ค.ศ. 1900 คำว่า “สำคัญ” ใช้ตามเกณฑ์ของ USGS ซึ่งให้คะแนนแต่ละเหตุการณ์จากขนาด รายงานการรับรู้ และผลกระทบที่ประเมินไว้',
    agenciesHeading: 'ข้อมูลแผ่นดินไหวและสึนามิของแต่ละประเทศ',
    agencies: {
      id: 'อินโดนีเซีย: การเตือนภัยแผ่นดินไหวและสึนามิของ BMKG',
      ph: 'ฟิลิปปินส์: ข้อมูลแผ่นดินไหวของ PHIVOLCS',
      my: 'มาเลเซีย: ข้อมูลแผ่นดินไหวและสึนามิของ MetMalaysia',
      th: 'ไทย: กองเฝ้าระวังแผ่นดินไหว กรมอุตุนิยมวิทยา',
      usgsMap: 'USGS: แผ่นดินไหวล่าสุดทั่วโลก',
      pager: 'USGS PAGER: การประเมินผลกระทบ'
    },
    footerData: 'ข้อมูลแผ่นดินไหว: สำนักงานสำรวจธรณีวิทยาสหรัฐฯ (สาธารณสมบัติ) แผนที่ฐาน: Natural Earth',
    footerDisclaimer: 'ไม่ใช่บริการเตือนภัย ในกรณีฉุกเฉิน ให้ปฏิบัติตามคำแนะนำของหน่วยงานระดับชาติและเจ้าหน้าที่ท้องถิ่น'
  },

  categories: {
    good: { label: 'ดี', short: 'ดี', advice: 'คุณภาพอากาศอยู่ในเกณฑ์ดี ทำกิจกรรมกลางแจ้งได้ตามปกติ' },
    moderate: {
      label: 'ปานกลาง',
      short: 'ปานกลาง',
      advice: 'ยอมรับได้สำหรับคนส่วนใหญ่ หากคุณไวต่อมลพิษทางอากาศเป็นพิเศษ ควรลดเวลาหรือความหนักของกิจกรรมกลางแจ้ง'
    },
    sensitive: {
      label: 'มีผลต่อกลุ่มเสี่ยง',
      short: 'กลุ่มเสี่ยง',
      advice: 'เด็ก ผู้สูงอายุ หญิงตั้งครรภ์ และผู้มีโรคหัวใจหรือโรคปอด ควรลดกิจกรรมกลางแจ้งที่ใช้เวลานานหรือใช้แรงมาก'
    },
    unhealthy: {
      label: 'มีผลต่อสุขภาพ',
      short: 'มีผลต่อสุขภาพ',
      advice:
        'ทุกคนควรลดกิจกรรมกลางแจ้งที่ใช้เวลานานหรือใช้แรงมาก กลุ่มเสี่ยงควรงดกิจกรรมดังกล่าว หากจำเป็นต้องอยู่กลางแจ้งนาน ควรสวมหน้ากาก N95 ที่กระชับใบหน้า'
    },
    'very-unhealthy': {
      label: 'มีผลต่อสุขภาพมาก',
      short: 'มีผลต่อสุขภาพมาก',
      advice:
        'ทุกคนควรงดกิจกรรมกลางแจ้งที่ใช้เวลานานหรือใช้แรงมาก กลุ่มเสี่ยงควรอยู่ในอาคาร ปิดหน้าต่าง และเปิดเครื่องฟอกอากาศหากทำได้'
    },
    hazardous: {
      label: 'อันตราย',
      short: 'อันตราย',
      advice: 'ทุกคนควรงดกิจกรรมทางกายกลางแจ้งทั้งหมด และอยู่ในอาคารโดยปิดหน้าต่าง ปฏิบัติตามคำแนะนำของหน่วยงานสาธารณสุขในพื้นที่'
    }
  },
  hazeLevels: { clear: 'ท้องฟ้าใส', light: 'หมอกควันบาง', hazy: 'มีหมอกควัน', thick: 'หมอกควันหนา' },
  compass: {
    N: 'เหนือ',
    NE: 'ตะวันออกเฉียงเหนือ',
    E: 'ตะวันออก',
    SE: 'ตะวันออกเฉียงใต้',
    S: 'ใต้',
    SW: 'ตะวันตกเฉียงใต้',
    W: 'ตะวันตก',
    NW: 'ตะวันตกเฉียงเหนือ'
  },
  placeWithArea: (area, country) => `${area} ${country}`,
  cityState: 'นครรัฐ',
  countries: {
    BN: 'บรูไน',
    KH: 'กัมพูชา',
    ID: 'อินโดนีเซีย',
    LA: 'ลาว',
    MY: 'มาเลเซีย',
    MM: 'เมียนมา',
    PH: 'ฟิลิปปินส์',
    SG: 'สิงคโปร์',
    TH: 'ไทย',
    TL: 'ติมอร์-เลสเต',
    VN: 'เวียดนาม'
  },
  areas: {
    Johor: 'ยะโฮร์',
    Perak: 'เประ',
    Penang: 'ปีนัง',
    Pahang: 'ปะหัง',
    Sarawak: 'ซาราวัก',
    Sabah: 'ซาบาห์',
    'East Java': 'ชวาตะวันออก',
    'North Sumatra': 'สุมาตราเหนือ',
    Riau: 'เรียว',
    'Riau Islands': 'หมู่เกาะเรียว',
    Jambi: 'จัมบี',
    'South Sumatra': 'สุมาตราใต้',
    'West Kalimantan': 'กาลีมันตันตะวันตก',
    'Central Kalimantan': 'กาลีมันตันกลาง',
    'South Kalimantan': 'กาลีมันตันใต้',
    'East Kalimantan': 'กาลีมันตันตะวันออก',
    Songkhla: 'สงขลา'
  },
  cityNames: {
    singapore: 'สิงคโปร์',
    'kuala-lumpur': 'กัวลาลัมเปอร์',
    'johor-bahru': 'ยะโฮร์บาห์รู',
    melaka: 'มะละกา',
    ipoh: 'อีโปห์',
    'george-town': 'จอร์จทาวน์',
    kuantan: 'กวนตัน',
    kuching: 'กูชิง',
    miri: 'มีรี',
    'kota-kinabalu': 'โกตากินาบาลู',
    jakarta: 'จาการ์ตา',
    surabaya: 'สุราบายา',
    medan: 'เมดาน',
    pekanbaru: 'เปอกันบารู',
    batam: 'บาตัม',
    jambi: 'จัมบี',
    palembang: 'ปาเล็มบัง',
    pontianak: 'ปนเตียนัก',
    'palangka-raya': 'ปาลังการายา',
    banjarmasin: 'บันจาร์มาซิน',
    samarinda: 'ซามารินดา',
    bangkok: 'กรุงเทพฯ',
    'chiang-mai': 'เชียงใหม่',
    'chiang-rai': 'เชียงราย',
    'khon-kaen': 'ขอนแก่น',
    'hat-yai': 'หาดใหญ่',
    'bandar-seri-begawan': 'บันดาร์เสรีเบกาวัน',
    'phnom-penh': 'พนมเปญ',
    'siem-reap': 'เสียมเรียบ',
    vientiane: 'เวียงจันทน์',
    'luang-prabang': 'หลวงพระบาง',
    yangon: 'ย่างกุ้ง',
    mandalay: 'มัณฑะเลย์',
    hanoi: 'ฮานอย',
    'ho-chi-minh-city': 'นครโฮจิมินห์',
    manila: 'มะนิลา',
    cebu: 'เซบู',
    davao: 'ดาเวา',
    dili: 'ดิลี'
  }
};
