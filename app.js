/**
 * Samanala Hydro Power Complex — Modern Portal Script
 * In-Page Dedicated Station View (SPA), Daily Statistics, Live Charts & Infinite Circular Carousel
 * Languages: English (EN), Sinhala (SI), Tamil (TA)
 */

// ==========================================
// 1. TRILINGUAL DICTIONARY (EN, SI, TA)
// ==========================================
let currentLang = localStorage.getItem('samanala_lang') || 'en';
let currentStationId = 'SMW';
let isStationViewActive = false;
let isContactViewActive = false;
let isNewsViewActive = false;
let isVisitUsViewActive = false;

const TRANSLATIONS = {
  en: {
    pageTitle: 'Samanala Hydro Power Complex | Sri Lanka Power Generation',
    selectLanguage: 'Select Language / භාෂාව / மொழி:',
    brandSubtitle: 'Samanala Complex',
    topTelemetry: 'Daily Statistics & SCADA',
    navHome: 'HOME',
    navAbout: 'ABOUT US',
    aboutBannerTitle: 'About Us',
    aboutBannerSub: 'Administrative Office & Asset Management for Samanala Complex Hydropower Stations under EGL.',
    visionTitle: 'VISION',
    visionText: 'ENRICH LIFE THROUGH POWER',
    missionTitle: 'MISSION',
    missionText: 'TO DEVELOP AND MAINTAIN AN EFFICIENT, COORDINATED, AND ECONOMICAL SYSTEM OF ELECTRICITY SUPPLY TO THE WHOLE OF SRI LANKA, WHILE ADHERING TO OUR CORE VALUES.',
    valuesTitle: 'CORE VALUES',
    val1: 'QUALITY',
    val2: 'SERVICE TO THE NATION',
    val3: 'EFFICIENCY AND EFFECTIVENESS',
    val4: 'SAFETY',
    val5: 'PROFESSIONALISM',
    val6: 'SUSTAINABILITY',
    val7: 'COMMITMENT',
    eglBadge: 'State-Owned Utility',
    eglTitle: 'Electricity Generation Lanka (Pvt) Ltd',
    eglPara1: "Electricity Generation Lanka (Private) Limited (EGL) is a 100% state-owned public utility company responsible for operating and maintaining Sri Lanka's state-owned power generation assets. Incorporated under the Companies Act, No. 07 of 2007 pursuant to the Sri Lanka Electricity Act, No. 36 of 2024 (as amended), EGL officially commenced operations on 9 March 2026 following the unbundling and dissolution of the former Ceylon Electricity Board.",
    eglPara2: "As one of the six successor entities created during Sri Lanka's power sector restructuring, EGL oversees the state's primary power generation portfolio, including the Mahaweli, Laxapana, and Samanala hydropower complexes, thermal power plants, and state-owned renewable installations such as wind farms. Operating as an unbundled wholesale generator, the company sells electrical energy into the national grid under Power Purchase Agreements (PPAs) and system dispatch protocols coordinated by the National System Operator (Pvt) Ltd, working alongside the newly separated transmission (NTNSP) and distribution (Electricity Distribution Lanka (Pvt) Ltd) entities to improve operational efficiency and transparency across the sector.",
    samanalaOverviewTitle: 'Samanala Complex',
    samanalaPara1: "As one of the three principal hydropower complexes under Electricity Generation Lanka (Private) Limited (EGL), the Samanala Hydropower Complex is a vital contributor to Sri Lanka's sustainable energy landscape. Operating across five major hydroelectric facilities—Samanalawewa, Kukule Ganga, Uma Oya, Inginiyagala, and Udawalawa Power Stations—the complex boasts a combined installed capacity of 327.95 MW.",
    samanalaPara2: "Generating an average of 1,046 GWh of clean electricity annually, the complex meets roughly 6% of the nation's total annual power demand while supporting essential downstream irrigation and agricultural systems. Directed and administered from its headquarters in Ratnapura under the leadership of the Director (Samanala Complex), our team is dedicated to delivering reliable, efficient, and environmentally responsible power to the national grid.",
    aboutBannerTitle: 'About Us',
    aboutBannerSub: 'Administrative Office & Asset Management for Samanala Complex Hydropower Stations under EGL.',
    aboutHl1Lbl: 'Average Annual Energy Dispatch (14% National Demand)',
    aboutHl2Lbl: 'Total Workforce (18 Engineers, 203 Technical, 150 Skilled)',
    aboutHl3Val: '117,477+ ha',
    aboutHl3Lbl: 'Cultivated Lands Supported with Irrigation Water',
    aboutHl4Val: '25+ Years',
    aboutHl4Lbl: 'Providing Green Energy & Flood Mitigation',
    aboutP1: 'Samanala complex is the administrative office of the five major hydropower stations in EGL. Samanala complex administrates Samanalawewa, Kukuleganga, Uma Oya, Udawalawa and Inginiyagala hydropower stations. The Deputy General Manager (Samanala Complex) holds the responsibility of asset ownership of Samanala Complex hydropower stations.',
    aboutP2: 'Samanala Complex power stations contribute to an average of 14% of annual Sri Lankan electricity demand by dispatching an average of 841 GWh of energy to the nation. Samanala complex provides clean renewable energy to the nation.',
    aboutP3: 'The total employee capacity of the Samanala complex in January 2024 is 380 persons. This team consists of 18 nos. of engineers, one accountant, a human resource officer, 203 nos. of skilled grade technical personnel, and 150 nos. of other skilled trade employees. The teamwork of these dedicated, self-motivated, friendly professionals is the key factor for the success of this prestigious hydropower complex.',
    aboutP4: 'Samanala complex has successfully achieved its primary objective of providing green energy while optimizing water usage over the last 25 years. Samanalawewa and Udawalawa power stations released water to 915 and 48,562 hectares of cultivated lands, while Inginiyagala and Uma Oya released water to 48,000 and 20,000 hectares respectively. On the other hand, the Kukuleganga power station, which is operated as a run-of-the-river type, contributes a tremendous amount of electricity generation while mitigating floods in the lower basin of the Kukuleganga river.',
    aboutP5: 'The office of the Deputy General Manager (Samanala Complex) provides administration, strategic planning, performance monitoring, engineering services, financing, and human resource management to the Samanala Complex power stations. There are 31 nos. of dedicated professionals working at the office providing essential services to stakeholders to operate their core business.',
    aboutDirectorRole: 'Director - Samanala Complex',
    aboutLeadershipTitle: 'Complex Leadership & DGM Office',
    aboutLeadershipDesc: 'The Samanala Complex Administrative Office—permanently established on EGL-owned land in Ratnapura New Town on <strong>17th September 2017</strong> (relocated from Divurumpitiya, Gatahatta)—oversees all five hydropower stations under the leadership of <strong>Eng. P. I. A. S. Perera</strong> (Director - Samanala Complex).',
    aboutCeHeading: 'Power Station Leadership — Chief Engineers',
    aboutCeSmwRole: 'Chief Engineer - Samanalawewa Power Station',
    aboutCeIngRole: 'Chief Engineer - Inginiyagala Power Station',
    aboutCeUdaRole: 'Chief Engineer - Udawalawa Power Station',
    aboutCeUmaRole: 'Chief Engineer - Uma Oya Power Station',
    aboutUnitsHeading: 'DGM Office Administrative Units',
    aboutUnitDirTitle: 'Director UNIT',
    aboutUnitDirDesc: "Mr. P.I.A.S. PERERA serves as the Director of the Samanala Complex, overseeing purchases, tenders, payments, CEV vehicle maintenance, civil affairs, and employee medical aid. The complex has around 380 employees, with T.D.K. as Chief Engineer (Electrical), T.N. Mr. Walpita as Civil Engineer, and J.J. Mr. Abeysekera performing additional duties. Permission to visit the power plants under the complex must be obtained through the DGM's office.",
    aboutUnitHrTitle: 'HR UNIT',
    aboutUnitHrDesc: "The Human Resource Unit of the Samanala Complex manages the personal, medical aid, and home files of approximately 380 employees. It handles key tasks such as salary increases, promotions, transfers, grievance resolution, medical allowance payments, and housing loan interest reimbursements, ensuring efficient HR management across all plants and offices under the Deputy General Manager's jurisdiction.",
    aboutUnitAccTitle: 'ACCOUNTS UNIT',
    aboutUnitAccDesc: "The Accounts Unit at Samanala Complex manages the salary files of nearly 380 officers and employees across all plants and the Deputy General Manager's office. They handle salary payments, disaster and vehicle loan payments, salary advances, and monthly and annual account reports, including issuing checks. This unit processes and pays not only the salaries of permanent employees but also those of apprentices, ensuring smooth financial operations for the organization.",
    footerContactDgm: 'Contact DGM Office',
    footerOpsHead: 'Operations & Portal',
    footerStSMW: 'Samanalawewa (120 MW)',
    footerStKUK: 'Kukule Ganga (70 MW)',
    footerStUMA: 'Uma Oya (120 MW)',
    footerStING: 'Inginiyagala (11.25 MW)',
    footerStUDA: 'Udawalawa (6 MW)',
    partnerMin: 'Ministry of Energy',
    partnerEgl: 'Electricity Generation Lanka (EGL)',
    partnerNtnsp: 'National Transmission (NTNSP)',
    partnerNso: 'National System Operator (NSO)',
    partnerCeb: 'Ceylon Electricity Board (CEB)',
    partnerPucsl: 'PUCSL Regulator',
    aboutDirectorName: 'P I A S Perera',
    aboutCeSmwName: 'Eng. A A Weerasinghe',
    aboutCeIngName: 'Eng. H L M C Senadeera',
    aboutCeUdaName: 'Eng. M A A P Bandara',
    aboutCeUmaName: 'Eng. M G S G Karunarathna',
    lblTel: 'Tel:',
    lblEmail: 'E-mail:',
    contactStDGM: 'DGM Office — Ratnapura',
    contactAddrSMW: 'Electricity Generation Lanka (Pvt) Ltd, Belihuloya, Balangoda.',
    contactAddrUDA: 'Electricity Generation Lanka (Pvt) Ltd, Udawalawa.',
    contactAddrKUK: 'Electricity Generation Lanka (Pvt) Ltd, Molkawa, Kalawana.',
    contactAddrING: 'Electricity Generation Lanka (Pvt) Ltd, Inginiyagala, Ampara.',
    contactAddrUMA: 'Electricity Generation Lanka (Pvt) Ltd, Karandagolla, Ella.',
    contactAddrDGM: 'No: 158/5, New Town, Ratnapura, Sri Lanka.',
    visitBookingTitle: 'Power Station Visit Booking',
    visitOpenNewTab: 'Open in New Tab',
    visitMapTitle: 'Power Stations Location & Route Map',
    visitMapSub: 'Select a station to view map & get Google Maps directions',
    btnGetDirections: 'Get Directions',
    stationMapTitle: 'Location & Route Map',
    news1Badge: 'Grid Milestone',
    news1Date: 'November 2026',
    news1Tag: 'Uma Oya 120 MW',
    news1Title: 'Uma Oya High-Head Pelton Units Achieve Peak Grid Dispatch',
    news1Excerpt: "Operating at a 725-meter hydraulic head, Uma Oya's twin 60 MW vertical Pelton turbines continue to supply vital evening peak power to the national transmission network.",
    news1Author: 'Samanala Operations Desk',
    news2Badge: 'Maintenance & Reliability',
    news2Date: 'October 2026',
    news2Tag: 'Samanalawewa PS',
    news2Title: 'Samanalawewa Completes Annual Francis Turbine Inspection',
    news2Excerpt: 'Engineering crews completed preventive maintenance on Unit 01 and 132kV switchyard protection relays, maintaining 99% availability ahead of northeast monsoon inflows.',
    news2Author: 'Maintenance Division',
    news3Badge: 'Public Visits',
    news3Date: 'September 2026',
    news3Tag: 'Educational Tours',
    news3Title: 'Educational Tours Open at Samanalawewa, Kukule, Inginiyagala & Udawalawa',
    news3Excerpt: 'Universities, technical colleges, and schools can submit official visit requests 3–4 days in advance. Note: Uma Oya station visits remain temporarily restricted for maintenance.',
    news3Author: 'DGM Office Ratnapura',
    news4Badge: 'Watershed Conservation',
    news4Date: 'August 2026',
    news4Tag: 'Walawe & Gal Oya',
    news4Title: 'Integrated Water Management Supports Downstream Agriculture',
    news4Excerpt: 'Coordinated releases from Inginiyagala (Senanayake Samudraya) and Udawalawa reservoirs ensured uninterrupted Yala season irrigation alongside steady hydro power generation.',
    news4Author: 'Hydrology & CSR Unit',
    navStations: 'POWER STATIONS',
    navNews: 'NEWS',
    navVisitUs: 'VISIT US',
    navContacts: 'CONTACTS',
    navLogin: 'LOGIN',
    backToStations: 'Back to Power Stations',
    specsTitle: 'Technical Specifications',
    overviewTitle: 'Engineering Overview & Operation',
    galleryTitle: 'Visual Gallery & Infrastructure',
    allStationsTitle: 'Explore Other Samanala Power Stations',
    prevStation: 'Prev Station',
    nextStation: 'Next Station',
    liveStatusLabel: 'Real-Time Dispatch',
    stSMW: 'Samanalawewa Power Station',
    stKUK: 'Kukule Ganga Power Station',
    stUMA: 'Uma Oya Power Station',
    stING: 'Inginiyagala Power Station',
    stUDA: 'Udawalawa Power Station',
    heroWelcomeTitle: 'Welcome To <span class="gradient-text">Samanala Hydro Power Complex</span>',
    heroWelcomeSub: 'Hydro Power Complex in Electricity Generation Lanka (Pvt) Ltd',
    heroTitle: 'Powering Sri Lanka’s Future Through <span class="gradient-text">Sustainable Hydropower</span> Generation',
    heroBtnTelemetry: 'View Daily Statistics',
    heroBtnStations: 'Explore 5 Power Stations',
    kpiCapacity: 'Total Installed Capacity',
    kpiDailyHydro: 'Daily Hydro Generation',
    kpiStations: 'Hydro Power Stations',
    kpiAnnual: 'Cumulative 2026 Energy Gen',
    kpiAvail: 'Grid Availability Factor',
    telemetrySub: 'DAILY STATISTICS & DISPATCH DASHBOARD',
    telemetryTitle: 'Samanala Complex Operating Status',
    telemetryDesc: 'Daily generation metrics and supervisory dispatch status across Samanalawewa, Kukule Ganga, Uma Oya, Inginiyagala, and Udawalawa power stations.',
    unitStatusTitle: 'Hydro Power Stations — Generator Unit Status',
    lastSync: 'Last Synchronized: ',
    autoRefresh: ' (Auto-refresh active)',
    dataDateLabel: 'Record Date:',
    legendRun: 'Running (R)',
    legendStby: 'Standby / Standstill (S)',
    legendPlnd: 'Planned Outage (PO)',
    legendForc: 'Forced Outage (FO)',
    colStation: 'Power Station',
    colMetric: 'Metric / Parameter',
    colCapacity: 'Capacity',
    colUnit1: 'Unit 01',
    colUnit2: 'Unit 02',
    colUnit3: 'Unit 03',
    colUnit4: 'Unit 04',
    colDispatch: 'Current Dispatch',
    colTotal: 'Complex Total',
    chartShareTitle: 'Hydro Unit Operating Status Share',
    plantDispatchTitle: 'Station Dispatch Output (MW)',
    totalDispatchLbl: 'Active Dispatch',
    runningUnitsLbl: 'Running Units',
    standbyUnitsLbl: 'Standby Units',
    gridFreqLbl: 'Grid Frequency',
    genBreakdownTitle: 'Samanala Complex — Daily Statistics & Generation Breakdown (MWh)',
    genBreakdownSub: 'Cumulative values for Fiscal Year 2026',
    refreshBtn: 'Refresh Data',
    resSub: 'HYDROLOGICAL MONITORING',
    resTitle: 'Reservoir Water Levels & Storage',
    resDesc: 'Daily water levels in Meters Above Mean Sea Level (MSL) and percentage active storage capacity across Samanala Complex catchments logged at 06:00 hrs daily.',
    resLogDate: 'Daily Log Date:',
    resFsl: 'Full Supply Level (FSL)',
    resCurLevel: 'Current Level:',
    resMinLevel: 'Min Operating Level:',
    resStorage: 'Active Storage:',
    resInflow: 'Inflow Rate:',
    resCapacityLbl: 'Capacity',
    smwResTitle: 'Samanalawewa Reservoir',
    smwRole: 'Major Peaking Storage',
    kukResTitle: 'Kukule Ganga Pondage',
    kukRole: 'Run-of-River Intake',
    umaResTitle: 'Dyraaba Reservoir (Uma Oya)',
    umaRole: 'High-Head Transfer',
    ingResTitle: 'Senanayake Samudraya',
    ingRole: 'Gal Oya Multi-Purpose',
    udaResTitle: 'Udawalawa Reservoir',
    udaRole: 'Walawe Basin Regulator',
    statSub: 'GENERATION INFRASTRUCTURE',
    statTitle: 'Samanala Complex Power Stations',
    statDesc: 'Five vital hydroelectric power stations spanning Sabaragamuwa, Southern, Uva, and Eastern provinces under Electricity Generation Lanka (Pvt) Ltd.',
    tabAll: 'All Stations (5)',
    tabHydro: 'Major Hydropower',
    tabCascade: 'Multi-Purpose & Irrigation',
    cardBtnSpec: 'View Full Specifications',
    newsBannerTitle: 'Latest News',
    newsBannerSub: 'Engineering milestones, grid synchronizations, hydrological reports, and community initiatives from the Samanala Hydro Power Complex.',
    visitBannerTitle: 'Power Station Visits',
    visitBannerSub: 'Educational and technical observation tours across Samanalawewa, Kukule Ganga (Dam visits only), Inginiyagala, and Udawalawa power stations.',
    visitDestTitle: 'Available Stations for Educational Visits',
    guidelinesTitle: 'Visitor Application Guidelines & Booking Rules',
    guidelinesSub: 'To schedule a visit to Samanalawewa, Kukule Ganga (Dam), Inginiyagala, or Udawalawa, please follow the official booking procedure:',
    step1Title: 'Advance Booking (3–4 Days)',
    step1Desc: 'Submit your visit request at least 3 to 4 days prior to the planned tour date. Visiting hours are strictly 8:30 AM to 4:00 PM.',
    step2Title: 'Official Letterhead (PDF)',
    step2Desc: 'Attach an official request letter in PDF format on your organization\'s letterhead listing participant details (NIC/names) and vehicle numbers.',
    step3Title: 'Security Clearance & Tour',
    step3Desc: 'Upon approval from the DGM Office (Ratnapura), present valid IDs at the station security gate for your guided tour.',
    contactBannerTitle: 'Contact us',
    adminOfficeTitle: 'Administration Office',
    adminOfficeSub: 'Office of Deputy General Manager (Samanala Complex)',
    adminOfficeLine1: 'Samanala Hydro Power Complex, Electricity Generation Lanka (Pvt) Ltd,',
    adminOfficeLine2: 'No: 158/5, New Town, Ratnapura,',
    adminOfficeLine3: 'Sri Lanka',
    partnersHead: 'Sector Ecosystem',
    cHqLbl: 'Headquarters:',
    cHqVal: 'No: 158/5, New Town, Ratnapura, Sri Lanka',
    cPhoneLbl: 'Hotlines:',
    cEmailLbl: 'Email:',
    cDeskLbl: 'Fax & Dispatch:',
    footerAbout: 'A key hydro-generation division under Electricity Generation Lanka (Pvt) Ltd (EGL). Operating Samanalawewa, Kukule Ganga, Uma Oya, Inginiyagala, and Udawalawa power stations to deliver clean, reliable electricity across Sri Lanka.',
    footerCopy: '© 2026 Samanala Hydro Power Complex. Electricity Generation Lanka (Pvt) Ltd (EGL) • Sri Lanka. All Rights Reserved.'
  },
  si: {
    pageTitle: 'සමනල ජල විදුලි සංකීර්ණය | ශ්‍රී ලංකා විදුලි ජනනය',
    selectLanguage: 'Select Language / භාෂාව / மொழி:',
    brandSubtitle: 'සමනල සංකීර්ණය',
    topTelemetry: 'දෛනික සංඛ්‍යාලේඛන',
    navHome: 'මුල් පිටුව',
    navAbout: 'අප ගැන',
    aboutBannerTitle: 'අප ගැන',
    aboutBannerSub: 'EGL යටතේ සමනල සංකීර්ණ ජල විදුලි බලාගාරවල පරිපාලන කාර්යාලය හා වත්කම් කළමනාකරණය.',
    visionTitle: 'දැක්ම (VISION)',
    visionText: 'බලශක්තියෙන් ජීවිත පෝෂණය කරමු',
    missionTitle: 'මෙහෙවර (MISSION)',
    missionText: 'අපගේ මූලික හරයන්ට අනුගත වෙමින් සමස්ත ශ්‍රී ලංකාවටම කාර්යක්ෂම, සම්බන්ධීකරණය කළ සහ ආර්ථිකමය විදුලි සැපයුම් පද්ධතියක් සංවර්ධනය කර පවත්වාගෙන යාම.',
    valuesTitle: 'මූලික හරයන් (CORE VALUES)',
    val1: 'ගුණාත්මකභාවය (QUALITY)',
    val2: 'ජාතියට සේවය (SERVICE TO THE NATION)',
    val3: 'කාර්යක්ෂමතාව සහ සඵලතාව',
    val4: 'ආරක්ෂාව (SAFETY)',
    val5: 'වෘත්තීයභාවය (PROFESSIONALISM)',
    val6: 'තිරසාරභාවය (SUSTAINABILITY)',
    val7: 'කැපවීම (COMMITMENT)',
    eglBadge: 'රාජ්‍ය විදුලි ජනන සමාගම',
    eglTitle: 'Electricity Generation Lanka (Pvt) Ltd (EGL)',
    eglPara1: 'Electricity Generation Lanka (Private) Limited (EGL) යනු ශ්‍රී ලංකාවේ රජය සතු විදුලි බලාගාර වත්කම් ක්‍රියාත්මක කිරීම සහ නඩත්තු කිරීම භාරව කටයුතු කරන 100%ක් රජය සතු පොදු උපයෝගිතා සමාගමකි. 2024 අංක 36 දරණ ශ්‍රී ලංකා විදුලිබල පනතට අනුකූලව 2007 අංක 07 දරණ සමාගම් පනත යටතේ සංස්ථාපිත EGL, හිටපු ලංකා විදුලිබල මණ්ඩලය ප්‍රතිව්‍යුහගත කිරීමෙන් පසු 2026 මාර්තු 09 වන දින නිල වශයෙන් මෙහෙයුම් ආරම්භ කළේය.',
    eglPara2: 'ශ්‍රී ලංකාවේ විදුලිබල ක්ෂේත්‍ර ප්‍රතිව්‍යුහගත කිරීමේදී පිහිටුවන ලද අනුප්‍රාප්තික ආයතන හයෙන් එකක් වන EGL, මහවැලි, ලක්ෂපාන සහ සමනල ජලවිදුලි සංකීර්ණ, තාප බලාගාර සහ සුළං බලාගාර ඇතුළු රජයේ ප්‍රධාන විදුලි ජනන කළඹ අධීක්ෂණය කරයි. National System Operator (Pvt) Ltd මගින් සම්බන්ධීකරණය කරන පද්ධති මෙහෙයුම් හා විදුලි මිලදී ගැනීමේ ගිවිසුම් (PPA) යටතේ ජාතික පද්ධතියට විදුලිය සපයමින් සම්ප්‍රේෂණ (NTNSP) සහ බෙදාහැරීමේ (EDL) ආයතන සමඟ එක්ව කටයුතු කරයි.',
    samanalaOverviewTitle: 'සමනල සංකීර්ණය',
    samanalaPara1: 'Electricity Generation Lanka (Pvt) Ltd (EGL) යටතේ පවතින ප්‍රධාන ජලවිදුලි සංකීර්ණ තුනෙන් එකක් වන සමනල ජලවිදුලි සංකීර්ණය, ශ්‍රී ලංකාවේ තිරසාර බලශක්ති ක්ෂේත්‍රයට සුවිශේෂී දායකත්වයක් සපයයි. සමනලවැව, කුකුළේ ගඟ, උමා ඔය, ඉඟිනියාගල සහ උඩවලව යන ප්‍රධාන ජලවිදුලි බලාගාර පහ හරහා මෙගාවොට් 327.95ක සමස්ත ස්ථාපිත ධාරිතාවකින් යුතුව ක්‍රියාත්මක වේ.',
    samanalaPara2: 'වාර්ෂිකව සාමාන්‍යයෙන් ගිගාවොට් පැය 1,046ක පිරිසිදු විදුලි බලයක් ජනනය කරමින් ජාතික විදුලි ඉල්ලුමෙන් 6%ක් පමණ සපුරාලන අතර පහළ නිම්න වාරිමාර්ග හා කෘෂිකාර්මික පද්ධති සඳහාද ජලය සපයයි. රත්නපුර මූලස්ථානයේ අධ්‍යක්ෂ (සමනල සංකීර්ණය) මගින් මෙහෙයවනු ලබන අපගේ කණ්ඩායම ජාතික පද්ධතියට විශ්වාසනීය හා පරිසර හිතකාමී විදුලිය සැපයීමට කැපවී සිටී.',
    aboutBannerTitle: 'අප ගැන',
    aboutBannerSub: 'EGL යටතේ පවතින සමනල සංකීර්ණ ජලවිදුලි බලාගාරවල පරිපාලන කාර්යාලය සහ වත්කම් කළමනාකරණය.',
    aboutHl1Lbl: 'සාමාන්‍ය වාර්ෂික විදුලි ජනනය (ජාතික ඉල්ලුමෙන් 14%)',
    aboutHl2Lbl: 'මුළු කාර්ය මණ්ඩලය (ඉංජිනේරුවන් 18, තාක්ෂණික 203, පුහුණු 150)',
    aboutHl3Val: 'හෙක්ටයාර 117,477+',
    aboutHl3Lbl: 'වාරි ජලය සපයනු ලබන වගා බිම් ප්‍රමාණය',
    aboutHl4Val: 'වසර 25+',
    aboutHl4Lbl: 'හරිත බලශක්ති සැපයුම හා ගංවතුර පාලනය',
    aboutP1: 'සමනල සංකීර්ණය යනු EGL යටතේ පවතින ප්‍රධාන ජලවිදුලි බලාගාර පහේ පරිපාලන කාර්යාලයයි. සමනලවැව, කුකුළේ ගඟ, උමා ඔය, උඩවලව සහ ඉඟිනියාගල ජලවිදුලි බලාගාර සමනල සංකීර්ණය මගින් පරිපාලනය කෙරේ. මෙම බලාගාරවල වත්කම් හිමිකාරිත්වයේ වගකීම නියෝජ්‍ය සාමාන්‍යාධිකාරී (සමනල සංකීර්ණය) විසින් දරනු ලැබේ.',
    aboutP2: 'සමනල සංකීර්ණයේ විදුලි බලාගාර වාර්ෂිකව සාමාන්‍යයෙන් ගිගාවොට් පැය 841ක විදුලිය ජාතික පද්ධතියට මුදා හරිමින් ශ්‍රී ලංකාවේ වාර්ෂික විදුලි ඉල්ලුමෙන් සාමාන්‍ය 14%කට දායක වේ. සමනල සංකීර්ණය ජාතියට පිරිසිදු පුනර්ජනනීය බලශක්තිය සපයයි.',
    aboutP3: '2024 ජනවාරි වන විට සමනල සංකීර්ණයේ මුළු සේවක සංඛ්‍යාව 380කි. මෙම කණ්ඩායමට ඉංජිනේරුවන් 18ක්, ගණකාධිකාරීවරයෙක්, මානව සම්පත් නිලධාරියෙක්, පුහුණු ශ්‍රේණියේ තාක්ෂණික නිලධාරීන් 203ක් සහ අනෙකුත් පුහුණු ශ්‍රේණියේ සේවකයින් 150ක් ඇතුළත් වේ. මෙම කැපවූ වෘත්තිකයන්ගේ කණ්ඩායම් හැඟීම මෙම සංකීර්ණයේ සාර්ථකත්වයේ ප්‍රධාන සාධකයයි.',
    aboutP4: 'පසුගිය වසර 25 තුළ ජල පරිභෝජනය ප්‍රශස්ත කරමින් හරිත බලශක්තිය සැපයීමේ මූලික අරමුණ සමනල සංකීර්ණය සාර්ථකව සපුරා ඇත. සමනලවැව සහ උඩවලව බලාගාර පිළිවෙලින් හෙක්ටයාර 915ක් සහ 48,562ක් වගා බිම් සඳහා ජලය මුදා හැර ඇති අතර ඉඟිනියාගල සහ උමා ඔය හෙක්ටයාර 48,000ක් සහ 20,000ක් සඳහා ජලය සපයයි. කුකුළේ ගඟ බලාගාරය ගංවතුර පාලනය කරමින් විශාල විදුලි ප්‍රමාණයක් ජනනය කරයි.',
    aboutP5: 'නියෝජ්‍ය සාමාන්‍යාධිකාරී (සමනල සංකීර්ණය) කාර්යාලය මගින් බලාගාර සඳහා පරිපාලන, උපායමාර්ගික සැලසුම්, කාර්යසාධන අධීක්ෂණ, ඉංජිනේරු සේවා, මූල්‍ය සහ මානව සම්පත් කළමනාකරණ සේවා සපයයි. කාර්යාලයේ කැපවූ වෘත්තිකයන් 31 දෙනෙකු සේවය කරයි.',
    aboutDirectorRole: 'අධ්‍යක්ෂ - සමනල සංකීර්ණය',
    aboutLeadershipTitle: 'සංකීර්ණ නායකත්වය සහ DGM කාර්යාලය',
    aboutLeadershipDesc: '<strong>2017 සැප්තැම්බර් 17</strong> වන දින රත්නපුර නව නගරයේ EGL සතු භූමියේ ස්ථිරව පිහිටුවන ලද සමනල සංකීර්ණ පරිපාලන කාර්යාලය (ගැටහැත්ත දිවුරුම්පිටිය සිට ගෙන එන ලදී) <strong>ඉංජි. පී. අයි. ඒ. එස්. පෙරේරා</strong> මහතාගේ (අධ්‍යක්ෂ - සමනල සංකීර්ණය) නායකත්වය යටතේ බලාගාර පහම අධීක්ෂණය කරයි.',
    aboutCeHeading: 'බලාගාර නායකත්වය — ප්‍රධාන ඉංජිනේරුවරුන්',
    aboutCeSmwRole: 'ප්‍රධාන ඉංජිනේරු - සමනලවැව විදුලි බලාගාරය',
    aboutCeIngRole: 'ප්‍රධාන ඉංජිනේරු - ඉඟිනියාගල විදුලි බලාගාරය',
    aboutCeUdaRole: 'ප්‍රධාන ඉංජිනේරු - උඩවලව විදුලි බලාගාරය',
    aboutCeUmaRole: 'ප්‍රධාන ඉංජිනේරු - උමා ඔය විදුලි බලාගාරය',
    aboutUnitsHeading: 'DGM කාර්යාලයේ පරිපාලන අංශ',
    aboutUnitDirTitle: 'අධ්‍යක්ෂ අංශය (Director UNIT)',
    aboutUnitDirDesc: 'පී.අයි.ඒ.එස්. පෙරේරා මහතා සමනල සංකීර්ණයේ අධ්‍යක්ෂවරයා ලෙස මිලදී ගැනීම්, ටෙන්ඩර්, ගෙවීම්, වාහන නඩත්තු, සිවිල් කටයුතු සහ සේවක වෛද්‍ය ආධාර අධීක්ෂණය කරයි. සේවකයින් 380ක් පමණ සිටින අතර, විදුලි බලාගාර නැරඹීම සඳහා අවසරය DGM කාර්යාලය හරහා ලබා ගත යුතුය.',
    aboutUnitHrTitle: 'මානව සම්පත් අංශය (HR UNIT)',
    aboutUnitHrDesc: 'සමනල සංකීර්ණයේ මානව සම්පත් අංශය සේවකයින් 380කගේ පමණ පෞද්ගලික, වෛද්‍ය ආධාර සහ නිවාස ලිපිගොනු කළමනාකරණය කරයි. වැටුප් වර්ධක, උසස්වීම්, ස්ථාන මාරුවීම්, දුක්ගැනවිලි විසඳීම, වෛද්‍ය දීමනා සහ නිවාස ණය පොලී ප්‍රතිපූරණ කටයුතු මෙම අංශය මගින් සිදු කෙරේ.',
    aboutUnitAccTitle: 'ගිණුම් අංශය (ACCOUNTS UNIT)',
    aboutUnitAccDesc: 'සමනල සංකීර්ණයේ ගිණුම් අංශය සියලුම බලාගාරවල සහ DGM කාර්යාලයේ නිලධාරීන් හා සේවකයින් 380කගේ පමණ වැටුප් ලිපිගොනු කළමනාකරණය කරයි. වැටුප් ගෙවීම්, ආපදා හා වාහන ණය, වැටුප් අත්තිකාරම්, මාසික හා වාර්ෂික ගිණුම් වාර්තා මෙන්ම ස්ථිර සේවකයින්ගේ හා ආධුනිකයින්ගේ වැටුප් ගෙවීම් කටයුතු සිදු කරයි.',
    footerContactDgm: 'DGM කාර්යාලය අමතන්න',
    footerOpsHead: 'මෙහෙයුම් හා ද්වාරය',
    footerStSMW: 'සමනලවැව (120 MW)',
    footerStKUK: 'කුකුළේ ගඟ (70 MW)',
    footerStUMA: 'උමා ඔය (120 MW)',
    footerStING: 'ඉඟිනියාගල (11.25 MW)',
    footerStUDA: 'උඩවලව (6 MW)',
    partnerMin: 'බලශක්ති අමාත්‍යාංශය',
    partnerEgl: 'Electricity Generation Lanka (EGL)',
    partnerNtnsp: 'ජාතික සම්ප්‍රේෂණ (NTNSP)',
    partnerNso: 'ජාතික පද්ධති මෙහෙයුම්කරු (NSO)',
    partnerCeb: 'ලංකා විදුලිබල මණ්ඩලය (CEB)',
    partnerPucsl: 'මහජන උපයෝගිතා කොමිසම (PUCSL)',
    aboutDirectorName: 'පී. අයි. ඒ. එස්. පෙරේරා',
    aboutCeSmwName: 'ඉංජි. ඒ. ඒ. වීරසිංහ',
    aboutCeIngName: 'ඉංජි. එච්. එල්. එම්. සී. සේනාධීර',
    aboutCeUdaName: 'ඉංජි. එම්. ඒ. ඒ. පී. බණ්ඩාර',
    aboutCeUmaName: 'ඉංජි. එම්. ජී. එස්. ජී. කරුණාරත්න',
    lblTel: 'දුරකථන:',
    lblEmail: 'විද්‍යුත් තැපෑල:',
    contactStDGM: 'නියෝජ්‍ය සාමාන්‍යාධිකාරී කාර්යාලය — රත්නපුර',
    contactAddrSMW: 'ඉලෙක්ට්‍රිසිටි ජෙනරේෂන් ලංකා (පුද්) සමාගම, බෙලිහුල්ඔය, බලංගොඩ.',
    contactAddrUDA: 'ඉලෙක්ට්‍රිසිටි ජෙනරේෂන් ලංකා (පුද්) සමාගම, උඩවලව.',
    contactAddrKUK: 'ඉලෙක්ට්‍රිසිටි ජෙනරේෂන් ලංකා (පුද්) සමාගම, මෝල්කාව, කලවාන.',
    contactAddrING: 'ඉලෙක්ට්‍රිසිටි ජෙනරේෂන් ලංකා (පුද්) සමාගම, ඉඟිනියාගල, අම්පාර.',
    contactAddrUMA: 'ඉලෙක්ට්‍රිසිටි ජෙනරේෂන් ලංකා (පුද්) සමාගම, කරඳගොල්ල, ඇල්ල.',
    contactAddrDGM: 'අංක: 158/5, නව නගරය, රත්නපුර, ශ්‍රී ලංකාව.',
    visitBookingTitle: 'විදුලි බලාගාර නැරඹුම් වෙන්කරවා ගැනීම',
    visitOpenNewTab: 'නව ටැබ් එකක විවෘත කරන්න',
    visitMapTitle: 'විදුලි බලාගාර පිහිටීම සහ මාර්ග සිතියම',
    visitMapSub: 'සිතියම බැලීමට සහ Google Maps මාර්ග උපදෙස් ලබා ගැනීමට බලාගාරයක් තෝරන්න',
    btnGetDirections: 'මාර්ග උපදෙස් ලබාගන්න',
    stationMapTitle: 'පිහිටීම සහ මාර්ග සිතියම',
    news1Badge: 'පද්ධති සන්ධිස්ථානය',
    news1Date: '2026 නොවැම්බර්',
    news1Tag: 'උමා ඔය 120 MW',
    news1Title: 'උමා ඔය අධි-පීඩන Pelton ඒකක උපරිම විදුලි සැපයුමට ළඟා වේ',
    news1Excerpt: 'මීටර් 725ක ජල පීඩනයක් යටතේ ක්‍රියාත්මක වන උමා ඔය 60 MW Pelton ටර්බයින යුගලය ජාතික පද්ධතියට සවස් කාලයේ උපරිම විදුලිය අඛණ්ඩව සපයයි.',
    news1Author: 'සමනල මෙහෙයුම් අංශය',
    news2Badge: 'නඩත්තුව සහ විශ්වාසනීයත්වය',
    news2Date: '2026 ඔක්තෝබර්',
    news2Tag: 'සමනලවැව බලාගාරය',
    news2Title: 'සමනලවැව වාර්ෂික Francis ටර්බයින් පරීක්ෂාව සාර්ථකව අවසන් කෙරේ',
    news2Excerpt: 'ඊසානදිග මෝසම් ජල ගලාඒම්වලට පෙර 99% ක්‍රියාකාරීත්වය තහවුරු කරමින් ඒකක 01 සහ 132kV උපපොළ ආරක්ෂණ පද්ධති නඩත්තු කටයුතු අවසන් කරන ලදී.',
    news2Author: 'නඩත්තු අංශය',
    news3Badge: 'මහජන සංචාර',
    news3Date: '2026 සැප්තැම්බර්',
    news3Tag: 'අධ්‍යාපන චාරිකා',
    news3Title: 'සමනලවැව, කුකුළේ ගඟ, ඉඟිනියාගල සහ උඩවලව බලාගාර නැරඹුම් විවෘතයි',
    news3Excerpt: 'විශ්වවිද්‍යාල, තාක්ෂණික විද්‍යාල සහ පාසල් සඳහා දින 3-4කට පෙර නිල ඉල්ලීම් ඉදිරිපත් කළ හැක. සටහන: නඩත්තු කටයුතු හේතුවෙන් උමා ඔය නැරඹුම් තාවකාලිකව සීමා කර ඇත.',
    news3Author: 'DGM කාර්යාලය රත්නපුර',
    news4Badge: 'ජල පෝෂක සංරක්ෂණය',
    news4Date: '2026 අගෝස්තු',
    news4Tag: 'වලවේ සහ ගල් ඔය',
    news4Title: 'ඒකාබද්ධ ජල කළමනාකරණය පහළ නිම්න කෘෂිකර්මාන්තයට සහාය වේ',
    news4Excerpt: 'ඉඟිනියාගල (සේනානායක සමුද්‍රය) සහ උඩවලව ජලාශවලින් සම්බන්ධීකරණය කරන ලද ජල මුදාහැරීම් මගින් යල කන්නයේ වගා කටයුතු සඳහා අඛණ්ඩ ජලය සපයන ලදී.',
    news4Author: 'ජලවිද්‍යා හා CSR අංශය',
    navStations: 'විදුලි බලාගාර',
    navNews: 'පුවත්',
    navVisitUs: 'සංචාරක තොරතුරු',
    navContacts: 'සම්බන්ධතා',
    navLogin: 'පිවිසෙන්න',
    backToStations: 'බලාගාර වෙත ආපසු',
    specsTitle: 'තාක්ෂණික පිරිවිතර',
    overviewTitle: 'ඉංජිනේරු දළ විශ්ලේෂණය',
    galleryTitle: 'ඡායාරූප හා යටිතල පහසුකම්',
    allStationsTitle: 'වෙනත් සමනල බලාගාර ගවේෂණය කරන්න',
    prevStation: 'පෙර බලාගාරය',
    nextStation: 'ඊළඟ බලාගාරය',
    liveStatusLabel: 'සජීවී විදුලි සැපයුම',
    stSMW: 'සමනලවැව විදුලි බලාගාරය',
    stKUK: 'කුකුළේ ගඟ විදුලි බලාගාරය',
    stUMA: 'උමා ඔය විදුලි බලාගාරය',
    stING: 'ඉඟිනියාගල විදුලි බලාගාරය',
    stUDA: 'උඩවලව විදුලි බලාගාරය',
    heroWelcomeTitle: '<span class="gradient-text">සමනල ජලවිදුලි සංකීර්ණයට</span> සාදරයෙන් පිළිගනිමු',
    heroWelcomeSub: 'Electricity Generation Lanka (Pvt) Ltd යටතේ ක්‍රියාත්මක ජලවිදුලි සංකීර්ණය',
    heroTitle: 'තිරසාර <span class="gradient-text">ජල විදුලි බලයෙන්</span> ශ්‍රී ලංකාවේ අනාගතය බලගැන්වීම',
    heroBtnTelemetry: 'දෛනික සංඛ්‍යාලේඛන බලන්න',
    heroBtnStations: 'බලාගාර 5 ගවේෂණය කරන්න',
    kpiCapacity: 'සමස්ත ස්ථාපිත ධාරිතාව',
    kpiDailyHydro: 'දෛනික ජල විදුලි ජනනය',
    kpiStations: 'ජල විදුලි බලාගාර',
    kpiAnnual: '2026 සමුච්චිත ජනනය',
    kpiAvail: 'පද්ධති සූදානම්තාව',
    telemetrySub: 'දෛනික සංඛ්‍යාලේඛන හා මෙහෙයුම් පුවරුව',
    telemetryTitle: 'සමනල සංකීර්ණ ක්‍රියාකාරී තත්ත්වය',
    telemetryDesc: 'සමනලවැව, කුකුළේ ගඟ, උමා ඔය, ඉඟිනියාගල සහ උඩවලව බලාගාරවල දෛනික ජනන දත්ත සහ යන්ත්‍ර තත්ත්වය.',
    unitStatusTitle: 'ජල විදුලි බලාගාර — ජනක යන්ත්‍ර තත්ත්වය',
    lastSync: 'අවසන් යාවත්කාලීනය: ',
    autoRefresh: ' (ස්වයංක්‍රීය යාවත්කාලීනය)',
    dataDateLabel: 'වාර්තා දිනය:',
    legendRun: 'ක්‍රියාත්මක (R)',
    legendStby: 'සූදානම් (S)',
    legendPlnd: 'සැලසුම් කළ නඩත්තු (PO)',
    legendForc: 'හදිසි නවතා දැමීම් (FO)',
    colStation: 'විදුලි බලාගාරය',
    colMetric: 'මිනුම / පරාමිතිය',
    colCapacity: 'ධාරිතාව',
    colUnit1: 'ඒකක 01',
    colUnit2: 'ඒකක 02',
    colUnit3: 'ඒකක 03',
    colUnit4: 'ඒකක 04',
    colDispatch: 'වත්මන් ජනනය',
    colTotal: 'සංකීර්ණ එකතුව',
    chartShareTitle: 'ජනක යන්ත්‍ර ක්‍රියාකාරී අනුපාතය',
    plantDispatchTitle: 'බලාගාර අනුව විදුලි ජනනය (MW)',
    totalDispatchLbl: 'සක්‍රීය ජනනය',
    runningUnitsLbl: 'ක්‍රියාත්මක ඒකක',
    standbyUnitsLbl: 'සූදානම් ඒකක',
    gridFreqLbl: 'පද්ධති සංඛ්‍යාතය',
    genBreakdownTitle: 'සමනල සංකීර්ණය — දෛනික සංඛ්‍යාලේඛන හා ජනන විශ්ලේෂණය (MWh)',
    genBreakdownSub: '2026 මූල්‍ය වර්ෂයේ සමුච්චිත දත්ත',
    refreshBtn: 'දත්ත යාවත්කාලීන කරන්න',
    resSub: 'ජල විද්‍යාත්මක නිරීක්ෂණ',
    resTitle: 'ප්‍රධාන ජලාශවල ජල මට්ටම් සහ ධාරිතාව',
    resDesc: 'සමනල සංකීර්ණ ජලාශවල මුහුදු මට්ටමේ සිට උස (MSL) සහ සක්‍රීය ජල ධාරිතාව.',
    resLogDate: 'දෛනික වාර්තා දිනය:',
    resFsl: 'පූර්ණ ජල මට්ටම (FSL)',
    resCurLevel: 'වත්මන් මට්ටම:',
    resMinLevel: 'අවම ක්‍රියාකාරී මට්ටම:',
    resStorage: 'සක්‍රීය ගබඩාව:',
    resInflow: 'ජල ගලාඒම:',
    resCapacityLbl: 'ධාරිතාව',
    smwResTitle: 'සමනලවැව ජලාශය',
    smwRole: 'ප්‍රධාන උපරිම ඉල්ලුම් ජලාශය',
    kukResTitle: 'කුකුළේ ගඟ ජලාශය',
    kukRole: 'ධාවන-ගංගා ජල ගබඩාව',
    umaResTitle: 'ඩයරාබා ජලාශය (උමා ඔය)',
    umaRole: 'අධි-පීඩන ජල හුවමාරුව',
    ingResTitle: 'සේනානායක සමුද්‍රය',
    ingRole: 'ගල් ඔය බහුකාර්ය ජලාශය',
    udaResTitle: 'උඩවලව ජලාශය',
    udaRole: 'වලවේ ද්‍රෝණි නියාමකය',
    statSub: 'විදුලි ජනන යටිතල පහසුකම්',
    statTitle: 'සමනල සංකීර්ණයේ විදුලි බලාගාර ගවේෂණය කරන්න',
    statDesc: 'Electricity Generation Lanka (Pvt) Ltd යටතේ ක්‍රියාත්මක වන ප්‍රධාන ජල විදුලි බලාගාර 5.',
    tabAll: 'සියලුම බලාගාර (5)',
    tabHydro: 'ප්‍රධාන ජල විදුලි',
    tabCascade: 'බහුකාර්ය හා වාරිමාර්ග',
    cardBtnSpec: 'සම්පූර්ණ විස්තර බලන්න',
    newsBannerTitle: 'නවතම පුවත් හා යාවත්කාලීන',
    newsBannerSub: 'සමනල ජල විදුලි සංකීර්ණයේ ඉංජිනේරුමය ජයග්‍රහණ, නඩත්තු කටයුතු හා ප්‍රජා සත්කාර.',
    visitBannerTitle: 'බලාගාර නැරඹීමේ සංචාර — සමනල සංකීර්ණය',
    visitBannerSub: 'සමනලවැව, කුකුළේ ගඟ (වේල්ල නැරඹීම පමණි), ඉඟිනියාගල සහ උඩවලව බලාගාර සඳහා අධ්‍යාපනික සංචාර.',
    visitDestTitle: 'අධ්‍යාපනික සංචාර සඳහා විවෘත බලාගාර',
    guidelinesTitle: 'සංචාරක අයදුම්පත් උපදෙස් හා නීති රීති',
    guidelinesSub: 'බලාගාර නැරඹීම සඳහා අවම වශයෙන් දින 3–4 කට පෙර අයදුම් කළ යුතුය:',
    step1Title: 'පූර්ව වෙන්කිරීම (දින 3–4 කට පෙර)',
    step1Desc: 'සංචාරයට දින 3–4 කට පෙර ඉල්ලීම ඉදිරිපත් කරන්න. නැරඹුම් වේලාවන් පෙ.ව. 8:30 – ප.ව. 4:00.',
    step2Title: 'නිල ලිපි ශීර්ෂය (PDF)',
    step2Desc: 'ආයතනයේ නිල ලිපි ශීර්ෂයක PDF ඉල්ලුම් ලිපියක් (සහභාගිවන්නන්ගේ විස්තර හා වාහන අංක සමඟ) ඉදිරිපත් කරන්න.',
    step3Title: 'ආරක්ෂක අනුමැතිය හා සංචාරය',
    step3Desc: 'රත්නපුර නියෝජ්‍ය සාමාන්‍යාධිකාරී කාර්යාලයේ අනුමැතියෙන් පසු වලංගු හැඳුනුම්පත් සමඟ පැමිණෙන්න.',
    contactBannerTitle: 'අප අමතන්න',
    adminOfficeTitle: 'පරිපාලන කාර්යාලය',
    adminOfficeSub: 'නියෝජ්‍ය සාමාන්‍යාධිකාරී කාර්යාලය (සමනල සංකීර්ණය)',
    adminOfficeLine1: 'සමනල ජල විදුලි සංකීර්ණය, Electricity Generation Lanka (Pvt) Ltd,',
    adminOfficeLine2: 'අංක: 158/5, නව නගරය, රත්නපුර,',
    adminOfficeLine3: 'ශ්‍රී ලංකාව',
    partnersHead: 'බලශක්ති ආයතන',
    cHqLbl: 'ප්‍රධාන කාර්යාලය:',
    cHqVal: 'අංක: 158/5, නව නගරය, රත්නපුර, ශ්‍රී ලංකාව',
    cPhoneLbl: 'දුරකථන:',
    cEmailLbl: 'විද්‍යුත් තැපෑල:',
    cDeskLbl: 'ෆැක්ස්:',
    footerAbout: 'Electricity Generation Lanka (Pvt) Ltd (EGL) යටතේ සමනලවැව, කුකුළේ ගඟ, උමා ඔය, ඉඟිනියාගල සහ උඩවලව බලාගාර මෙහෙයවමින් පිරිසිදු විදුලිය සපයයි.',
    footerCopy: '© 2026 සමනල ජල විදුලි සංකීර්ණය. Electricity Generation Lanka (Pvt) Ltd (EGL) • ශ්‍රී ලංකාව.'
  },
  ta: {
    pageTitle: 'சமநல நீர்மின் வளாகம் | இலங்கை மின் உற்பத்தி',
    selectLanguage: 'Select Language / භාෂාව / மொழி:',
    brandSubtitle: 'சமநல வளாகம்',
    topTelemetry: 'தினசரி புள்ளிவிவரம்',
    navHome: 'முகப்பு',
    navAbout: 'எங்களைப் பற்றி',
    aboutBannerTitle: 'எங்களைப் பற்றி',
    aboutBannerSub: 'EGL கீழ் சமநல வளாக நீர்மின் நிலையங்களின் நிர்வாக அலுவலகம் மற்றும் சொத்து மேலாண்மை.',
    visionTitle: 'தொலைநோக்கு (VISION)',
    visionText: 'மின்சாரத்தின் மூலம் வாழ்க்கையை வளப்படுத்துவோம்',
    missionTitle: 'பணி (MISSION)',
    missionText: 'எங்கள் அடிப்படை மதிப்புகளைப் பின்பற்றி முழு இலங்கைக்கும் திறமையான, ஒருங்கிணைந்த மற்றும் சிக்கனமான மின்சார விநியோக அமைப்பை உருவாக்கி பராமரித்தல்.',
    valuesTitle: 'அடிப்படை மதிப்புகள் (CORE VALUES)',
    val1: 'தரம் (QUALITY)',
    val2: 'தேசத்திற்கான சேவை',
    val3: 'திறன் மற்றும் செயல்திறன்',
    val4: 'பாதுகாப்பு (SAFETY)',
    val5: 'தொழில்முறைமை',
    val6: 'நிலைத்தன்மை',
    val7: 'அர்ப்பணிப்பு',
    eglBadge: 'அரச மின் உற்பத்தி நிறுவனம்',
    eglTitle: 'Electricity Generation Lanka (Pvt) Ltd (EGL)',
    eglPara1: 'எலக்ட்ரிசிட்டி ஜெனரேஷன் லங்கா (பிரைவேட்) லிமிடெட் (EGL) என்பது இலங்கையின் அரசுக்குச் சொந்தமான மின் உற்பத்தி சொத்துக்களை இயக்குவதற்கும் பராமரிப்பதற்கும் பொறுப்பான 100% அரசுக்குச் சொந்தமான பொது பயன்பாட்டு நிறுவனமாகும். 2024 ஆம் ஆண்டின் 36 ஆம் இலக்க இலங்கை மின்சார சட்டத்திற்கு இணங்க 2007 ஆம் ஆண்டின் 07 ஆம் இலக்க கம்பெனிகள் சட்டத்தின் கீழ் நிறுவப்பட்ட EGL, 2026 மார்ச் 09 அன்று உத்தியோகபூர்வமாக செயற்பாடுகளை ஆரம்பித்தது.',
    eglPara2: 'இலங்கையின் மின்சாரத் துறை மறுசீரமைப்பின் போது உருவாக்கப்பட்ட ஆறு வாரிசு நிறுவனங்களில் ஒன்றான EGL, மகாவலி, லக்சபான மற்றும் சமநல நீர்மின் வளாகங்கள், அனல் மின் நிலையங்கள் மற்றும் காற்றாலைகள் உள்ளிட்ட அரசின் பிரதான மின் உற்பத்தி கட்டமைப்பை நிர்வகிக்கிறது. தேசிய முறைமை செயற்பாட்டாளரின் (NSO) வழிகாட்டலின் கீழ் தேசிய மின் கட்டமைப்பிற்கு மின்சாரத்தை வழங்குகிறது.',
    samanalaOverviewTitle: 'சமநல வளாகம்',
    samanalaPara1: 'Electricity Generation Lanka (Pvt) Ltd (EGL) நிறுவனத்தின் கீழுள்ள மூன்று பிரதான நீர்மின் வளாகங்களில் ஒன்றான சமநல நீர்மின் வளாகம் இலங்கையின் நிலையான எரிசக்திக்கு முக்கிய பங்களிப்பு வழங்குகிறது. சமநலவெவ, குக்குலே கங்கை, உமா ஓயா, இங்கினியாகல மற்றும் உடவளவை ஆகிய ஐந்து முக்கிய நீர்மின் நிலையங்கள் மூலம் 327.95 MW மொத்த திறனுடன் இயங்குகிறது.',
    samanalaPara2: 'ஆண்டுதோறும் சராசரியாக 1,046 GWh தூய மின்சாரத்தை உற்பத்தி செய்து நாட்டின் மொத்த மின் தேவையில் சுமார் 6% ஐ பூர்த்தி செய்வதுடன் நீர்ப்பாசன மற்றும் விவசாய தேவைகளுக்கும் நீர் வழங்குகிறது. இரத்தினபுரி தலைமையகத்திலிருந்து இயக்குநர் (சமநல வளாகம்) தலைமையில் தேசிய மின் கட்டமைப்பிற்கு நம்பகமான மின்சாரத்தை வழங்க எமது குழு அர்ப்பணிப்புடன் செயற்படுகிறது.',
    aboutBannerTitle: 'எங்களைப் பற்றி',
    aboutBannerSub: 'EGL கீழுள்ள சமநல வளாக நீர்மின் நிலையங்களுக்கான நிர்வாக அலுவலகம் மற்றும் சொத்து முகாமைத்துவம்.',
    aboutHl1Lbl: 'சராசரி வருடாந்திர மின் உற்பத்தி (தேசிய தேவையில் 14%)',
    aboutHl2Lbl: 'மொத்த பணியாளர்கள் (18 பொறியாளர்கள், 203 தொழில்நுட்ப, 150 திறன்)',
    aboutHl3Val: '117,477+ ஹெக்டேர்',
    aboutHl3Lbl: 'நீர்ப்பாசன நீர் வழங்கப்படும் விளைநிலங்கள்',
    aboutHl4Val: '25+ ஆண்டுகள்',
    aboutHl4Lbl: 'பசுமை ஆற்றல் மற்றும் வெள்ளக் கட்டுப்பாடு',
    aboutP1: 'சமநல வளாகம் என்பது EGL இல் உள்ள ஐந்து முக்கிய நீர்மின் நிலையங்களின் நிர்வாக அலுவலகமாகும். சமநலவெவ, குக்குலே கங்கை, உமா ஓயா, உடவளவை மற்றும் இங்கினியாகல நீர்மின் நிலையங்களை சமநல வளாகம் நிர்வகிக்கிறது.',
    aboutP2: 'சமநல வளாக மின் நிலையங்கள் ஆண்டுதோறும் சராசரியாக 841 GWh மின்சாரத்தை வழங்குவதன் மூலம் இலங்கையின் வருடாந்திர மின் தேவையில் சராசரியாக 14% பங்களிக்கின்றன.',
    aboutP3: '2024 ஜனவரியில் சமநல வளாகத்தின் மொத்த ஊழியர் எண்ணிக்கை 380 ஆகும். இதில் 18 பொறியாளர்கள், ஒரு கணக்காளர், மனித வள அதிகாரி, 203 தொழில்நுட்ப ஊழியர்கள் மற்றும் 150 திறன் சார்ந்த ஊழியர்கள் உள்ளனர்.',
    aboutP4: 'கடந்த 25 ஆண்டுகளாக நீர் பயன்பட்டை மேம்படுத்தி பசுமை ஆற்றலை வழங்கும் முதன்மை நோக்கத்தை சமநல வளாகம் வெற்றிகரமாக நிறைவேற்றியுள்ளது. சமநலவெவ, உடவளவை, இங்கினியாகல மற்றும் உமா ஓயா நிலையங்கள் ஆயிரக்கணக்கான ஹெக்டேர் விளைநிலங்களுக்கு நீர்ப்பாசன நீரை வழங்குகின்றன.',
    aboutP5: 'துணைப் பொது முகாமையாளர் (சமநல வளாகம்) அலுவலகம் நிர்வாகம், மூலோபாய திட்டமிடல், செயல்திறன் கண்காணிப்பு, பொறியியல் சேவைகள், நிதி மற்றும் மனித வள முகாமைத்துவ சேவைகளை வழங்குகிறது. 31 அர்ப்பணிப்புள்ள நிபுணர்கள் இங்கு பணியாற்றுகின்றனர்.',
    aboutDirectorRole: 'இயக்குநர் - சமநல வளாகம்',
    aboutLeadershipTitle: 'வளாக தலைமைத்துவம் & DGM அலுவலகம்',
    aboutLeadershipDesc: '<strong>2017 செப்டம்பர் 17</strong> அன்று இரத்தினபுரி புதிய நகரத்தில் EGL க்குச் சொந்தமான நிலத்தில் நிரந்தரமாக நிறுவப்பட்ட சமநல வளாக நிர்வாக அலுவலகம், <strong>பொறியாளர் P. I. A. S. பெரேரா</strong> (இயக்குநர் - சமநல வளாகம்) தலைமையில் ஐந்து நீர்மின் நிலையங்களையும் மேற்பார்வையிடுகிறது.',
    aboutCeHeading: 'மின் நிலைய தலைமைத்துவம் — தலைமை பொறியாளர்கள்',
    aboutCeSmwRole: 'தலைமை பொறியாளர் - சமநலவெவ மின் நிலையம்',
    aboutCeIngRole: 'தலைமை பொறியாளர் - இங்கினியாகல மின் நிலையம்',
    aboutCeUdaRole: 'தலைமை பொறியாளர் - உடவளவை மின் நிலையம்',
    aboutCeUmaRole: 'தலைமை பொறியாளர் - உமா ஓயா மின் நிலையம்',
    aboutUnitsHeading: 'DGM அலுவலக நிர்வாகப் பிரிவுகள்',
    aboutUnitDirTitle: 'இயக்குநர் பிரிவு (Director UNIT)',
    aboutUnitDirDesc: 'திரு. P.I.A.S. பெரேரா சமநல வளாகத்தின் இயக்குநராக கொள்முதல், ஒப்பந்தப்புள்ளிகள், கொடுப்பனவுகள், வாகன பராமரிப்பு, சிவில் விவகாரங்கள் மற்றும் ஊழியர் மருத்துவ உதவிகளை மேற்பார்வையிடுகிறார். மின் நிலையங்களைப் பார்வையிட DGM அலுவலகம் மூலம் அனுமதி பெற வேண்டும்.',
    aboutUnitHrTitle: 'மனித வளப் பிரிவு (HR UNIT)',
    aboutUnitHrDesc: 'சமநல வளாகத்தின் மனித வளப் பிரிவு சுமார் 380 ஊழியர்களின் தனிப்பட்ட, மருத்துவ உதவி மற்றும் வீட்டுக் கோப்புகளை நிர்வகிக்கிறது. சம்பள உயர்வு, பதவி உயர்வு, இடமாற்றம் மற்றும் மருத்துவ கொடுப்பனவுகளைக் கையாள்கிறது.',
    aboutUnitAccTitle: 'கணக்குப் பிரிவு (ACCOUNTS UNIT)',
    aboutUnitAccDesc: 'சமநல வளாகத்தின் கணக்குப் பிரிவு அனைத்து நிலையங்கள் மற்றும் DGM அலுவலகத்தின் சுமார் 380 ஊழியர்களின் சம்பளக் கோப்புகளை நிர்வகிக்கிறது. நிரந்தர ஊழியர்கள் மற்றும் பயிற்சியாளர்களின் சம்பளம், கடன் மற்றும் கணக்கு அறிக்கைகளைக் கையாள்கிறது.',
    footerContactDgm: 'DGM அலுவலகத்தைத் தொடர்பு கொள்ள',
    footerOpsHead: 'செயல்பாடுகள் & இணையதளம்',
    footerStSMW: 'சமநலவெவ (120 MW)',
    footerStKUK: 'குக்குலே கங்கை (70 MW)',
    footerStUMA: 'உமா ஓயா (120 MW)',
    footerStING: 'இங்கினியாகல (11.25 MW)',
    footerStUDA: 'உடவளவை (6 MW)',
    partnerMin: 'எரிசக்தி அமைச்சு',
    partnerEgl: 'Electricity Generation Lanka (EGL)',
    partnerNtnsp: 'தேசிய பரிமாற்றம் (NTNSP)',
    partnerNso: 'தேசிய முறைமை செயற்பாட்டாளர் (NSO)',
    partnerCeb: 'இலங்கை மின்சார சபை (CEB)',
    partnerPucsl: 'PUCSL ஒழுங்குபடுத்தி',
    aboutDirectorName: 'பி. ஐ. ஏ. எஸ். பெரேரா',
    aboutCeSmwName: 'பொறி. ஏ. ஏ. வீரசிங்க',
    aboutCeIngName: 'பொறி. எச். எல். எம். சி. சேனாதீர',
    aboutCeUdaName: 'பொறி. எம். ஏ. ஏ. பி. பண்டார',
    aboutCeUmaName: 'பொறி. எம். ஜி. எஸ். ஜி. கருணாரத்ன',
    lblTel: 'தொலைபேசி:',
    lblEmail: 'மின்னஞ்சல்:',
    contactStDGM: 'துணைப் பொது முகாமையாளர் அலுவலகம் — இரத்தினபுரி',
    contactAddrSMW: 'எலக்ட்ரிசிட்டி ஜெனரேஷன் லங்கா (பிரைவேட்) லிமிடெட், பெலிஹுல்ஓயா, பலாங்கொடை.',
    contactAddrUDA: 'எலக்ட்ரிசிட்டி ஜெனரேஷன் லங்கா (பிரைவேட்) லிமிடெட், உடவளவை.',
    contactAddrKUK: 'எலக்ட்ரிசிட்டி ஜெனரேஷன் லங்கா (பிரைவேட்) லிமிடெட், மோல்காவ, கலவானை.',
    contactAddrING: 'எலக்ட்ரிசிட்டி ஜெனரேஷன் லங்கா (பிரைவேட்) லிமிடெட், இங்கினியாகல, அம்பாறை.',
    contactAddrUMA: 'எலக்ட்ரிசிட்டி ஜெனரேஷன் லங்கா (பிரைவேட்) லிமிடெட், கரந்தகொல்ல, எல்ல.',
    contactAddrDGM: 'இல: 158/5, புதிய நகரம், இரத்தினபுரி, இலங்கை.',
    visitBookingTitle: 'மின் நிலைய பார்வை முன்பதிவு',
    visitOpenNewTab: 'புதிய தாவலில் திறக்கவும்',
    visitMapTitle: 'மின் நிலையங்களின் இருப்பிடம் & வழி வரைபடம்',
    visitMapSub: 'வரைபடம் மற்றும் Google Maps வழிகாட்டுதலைப் பெற நிலையத்தைத் தேர்ந்தெடுக்கவும்',
    btnGetDirections: 'வழிகாட்டுதல் பெறவும்',
    stationMapTitle: 'இருப்பிடம் & வழி வரைபடம்',
    news1Badge: 'மின் கட்டமைப்பு மைல்கல்',
    news1Date: 'நவம்பர் 2026',
    news1Tag: 'உமா ஓயா 120 MW',
    news1Title: 'உமா ஓயா Pelton அலகுகள் உச்ச மின் விநியோகத்தை எட்டின',
    news1Excerpt: '725 மீட்டர் நீர்மின் அழுத்தத்தில் இயங்கும் உமா ஓயா இரட்டை 60 MW Pelton டர்பைன்கள் தேசிய மின் கட்டமைப்பிற்கு மாலை நேர உச்ச மின்சாரத்தைத் தொடர்ந்து வழங்குகின்றன.',
    news1Author: 'சமநல செயல்பாட்டுப் பிரிவு',
    news2Badge: 'பராமரிப்பு & நம்பகத்தன்மை',
    news2Date: 'அக்டோபர் 2026',
    news2Tag: 'சமநலவெவ நிலையம்',
    news2Title: 'சமநலவெவ வருடாந்திர Francis டர்பைன் ஆய்வு நிறைவு',
    news2Excerpt: 'வடகிழக்கு பருவமழைக்கு முன்னதாக 99% தயார்நிலையை உறுதிசெய்து அலகு 01 மற்றும் 132kV பாதுகாப்பு அமைப்புகளின் பராமரிப்புப் பணிகள் நிறைவடைந்தன.',
    news2Author: 'பராமரிப்புப் பிரிவு',
    news3Badge: 'பொதுப் பார்வைகள்',
    news3Date: 'செப்டம்பர் 2026',
    news3Tag: 'கல்விச் சுற்றுலா',
    news3Title: 'சமநலவெவ, குக்குலே, இங்கினியாகல & உடவளவை பார்வையிடத் திறக்கப்பட்டுள்ளன',
    news3Excerpt: 'பல்கலைக்கழகங்கள், தொழில்நுட்பக் கல்லூரிகள் மற்றும் பாடசாலைகள் 3–4 நாட்களுக்கு முன்னதாக விண்ணப்பிக்கலாம். குறிப்பு: பராமரிப்பு காரணமாக உமா ஓயா தற்காலிகமாக மூடப்பட்டுள்ளது.',
    news3Author: 'DGM அலுவலகம் இரத்தினபுரி',
    news4Badge: 'நீர்ப்பிடிப்புப் பாதுகாப்பு',
    news4Date: 'ஆகஸ்ட் 2026',
    news4Tag: 'வளவை & கல் ஓயா',
    news4Title: 'ஒருங்கிணைந்த நீர் முகாமைத்துவம் விவசாயத்திற்கு உதவுகிறது',
    news4Excerpt: 'இங்கினியாகல (சேனாநாயக்க சமுத்திரம்) மற்றும் உடவளவை நீர்த்தேக்கங்களிலிருந்து திறந்துவிடப்பட்ட நீர் யால போக நீர்ப்பாசனத்திற்குத் தடையின்றி உதவியது.',
    news4Author: 'நீரியல் & CSR பிரிவு',
    navStations: 'மின் நிலையங்கள்',
    navNews: 'செய்திகள்',
    navVisitUs: 'பார்வையிட',
    navContacts: 'தொடர்புகள்',
    navLogin: 'உள்நுழைக',
    backToStations: 'மின் நிலையங்களுக்குத் திரும்பு',
    specsTitle: 'தொழில்நுட்ப விவரக்குறிப்புகள்',
    overviewTitle: 'பொறியியல் கண்ணோட்டம்',
    galleryTitle: 'படத்தொகுப்பு & கட்டமைப்பு',
    allStationsTitle: 'பிற சமநல மின் நிலையங்களை ஆராயுங்கள்',
    prevStation: 'முந்தைய நிலையம்',
    nextStation: 'அடுத்த நிலையம்',
    liveStatusLabel: 'நேரலை மின் விநியோகம்',
    stSMW: 'சமநலவெவ மின் நிலையம்',
    stKUK: 'குகுலே கங்கை மின் நிலையம்',
    stUMA: 'உமா ஓயா மின் நிலையம்',
    stING: 'இங்கினியாகல மின் நிலையம்',
    stUDA: 'உடவளவை மின் நிலையம்',
    heroWelcomeTitle: '<span class="gradient-text">சமநல நீர்மின் வளாகத்திற்கு</span> நல்வரவு',
    heroWelcomeSub: 'Electricity Generation Lanka (Pvt) Ltd கீழ் இயங்கும் நீர்மின் வளாகம்',
    heroTitle: 'நிலையான <span class="gradient-text">நீர்மின் ஆற்றல்</span> மூலம் இலங்கையின் எதிர்காலத்தை ஒளிரச் செய்தல்',
    heroBtnTelemetry: 'தினசரி புள்ளிவிவரங்களைப் பார்க்க',
    heroBtnStations: '5 மின் நிலையங்களை ஆராயுங்கள்',
    kpiCapacity: 'மொத்த நிறுவப்பட்ட திறன்',
    kpiDailyHydro: 'தினசரி நீர்மின் உற்பத்தி',
    kpiStations: 'நீர்மின் நிலையங்கள்',
    kpiAnnual: '2026 மொத்த உற்பத்தி',
    kpiAvail: 'மின் கட்டமைப்பு தயார்நிலை',
    telemetrySub: 'தினசரி புள்ளிவிவரம் & செயல்பாட்டுப் பலகை',
    telemetryTitle: 'சமநல வளாக செயல்பாட்டு நிலை',
    telemetryDesc: 'சமநலவெவ, குகுலே கங்கை, உமா ஓயா, இங்கினியாகல மற்றும் உடவளவை நிலையங்களின் தினசரி மின் உற்பத்தித் தரவுகள்.',
    unitStatusTitle: 'நீர்மின் நிலையங்கள் — ஜெனரேட்டர் அலகு நிலை',
    lastSync: 'கடைசி ஒத்திசைவு: ',
    autoRefresh: ' (தானியங்கி புதுப்பிப்பு)',
    dataDateLabel: 'பதிவு தேதி:',
    legendRun: 'இயக்கம் (R)',
    legendStby: 'தயார் (S)',
    legendPlnd: 'திட்டமிட்ட பராமரிப்பு (PO)',
    legendForc: 'எதிர்பாராத நிறுத்தம் (FO)',
    colStation: 'மின் நிலையம்',
    colMetric: 'அளவீடு / அளவுரு',
    colCapacity: 'திறன்',
    colUnit1: 'அலகு 01',
    colUnit2: 'அலகு 02',
    colUnit3: 'அலகு 03',
    colUnit4: 'அலகு 04',
    colDispatch: 'தற்போதைய உற்பத்தி',
    colTotal: 'வளாக மொத்தம்',
    chartShareTitle: 'நீர்மின் அலகு செயல்பாட்டுப் பங்கு',
    plantDispatchTitle: 'நிலைய வாரியான உற்பத்தி (MW)',
    totalDispatchLbl: 'செயலில் உள்ள உற்பத்தி',
    runningUnitsLbl: 'இயங்கும் அலகுகள்',
    standbyUnitsLbl: 'தயார் அலகுகள்',
    gridFreqLbl: 'கட்டமைப்பு அதிர்வெண்',
    genBreakdownTitle: 'சமநல வளாகம் — தினசரி புள்ளிவிவரம் (MWh)',
    genBreakdownSub: '2026 நிதியாண்டின் திரட்டப்பட்ட மதிப்புகள்',
    refreshBtn: 'தரவைப் புதுப்பி',
    resSub: 'நீரியல் கண்காணிப்பு',
    resTitle: 'முக்கிய நீர்த்தேக்க நீர் மட்டங்கள்',
    resDesc: 'சமநல வளாக நீர்த்தேக்கங்களின் தினசரி நீர் மட்டம் (MSL) மற்றும் செயலில் உள்ள சேமிப்புத் திறன்.',
    resLogDate: 'தினசரி பதிவு தேதி:',
    resFsl: 'முழு நீர் மட்டம் (FSL)',
    resCurLevel: 'தற்போதைய மட்டம்:',
    resMinLevel: 'குறைந்தபட்ச மட்டம்:',
    resStorage: 'செயலில் உள்ள சேமிப்பு:',
    resInflow: 'நீர் வரத்து:',
    resCapacityLbl: 'கொள்ளளவு',
    smwResTitle: 'சமநலவெவ நீர்த்தேக்கம்',
    smwRole: 'பிரதான உச்ச சேமிப்பு',
    kukResTitle: 'குகுலே கங்கை நீர்த்தேக்கம்',
    kukRole: 'நதி ஓட்ட நீர் எடுப்பு',
    umaResTitle: 'டைராபா நீர்த்தேக்கம் (உமா ஓயா)',
    umaRole: 'உயர்-தலை நீர் மாற்றம்',
    ingResTitle: 'சேனாநாயக்க சமுத்திரம்',
    ingRole: 'கல் ஓயா பல்நோக்கு நீர்த்தேக்கம்',
    udaResTitle: 'உடவளவை நீர்த்தேக்கம்',
    udaRole: 'வளவை வடிநில ஒழுங்குமுறை',
    statSub: 'மின் உற்பத்தி கட்டமைப்பு',
    statTitle: 'சமநல வளாக மின் நிலையங்களை ஆராயுங்கள்',
    statDesc: 'Electricity Generation Lanka (Pvt) Ltd கீழ் இயங்கும் 5 முக்கிய நீர்மின் நிலையங்கள்.',
    tabAll: 'அனைத்து நிலையங்கள் (5)',
    tabHydro: 'பிரதான நீர்மின்',
    tabCascade: 'பல்நோக்கு & நீர்ப்பாசனம்',
    cardBtnSpec: 'முழு விவரங்களைப் பார்க்க',
    newsBannerTitle: 'சமீபத்திய செய்திகள் & புதுப்பிப்புகள்',
    newsBannerSub: 'சமநல நீர்மின் வளாகத்தின் பொறியியல் சாதனைகள், பராமரிப்பு மற்றும் சமூக முயற்சிகள்.',
    visitBannerTitle: 'மின் நிலையப் பார்வை — சமநல வளாகம்',
    visitBannerSub: 'சமநலவெவ, குகுலே கங்கை (அணைப் பார்வை மட்டும்), இங்கினியாகல மற்றும் உடவளவை நிலையங்களுக்கான கல்விச் சுற்றுலா.',
    visitDestTitle: 'கல்விச் சுற்றுலாவுக்கு கிடைக்கும் நிலையங்கள்',
    guidelinesTitle: 'பார்வையாளர் விண்ணப்ப வழிகாட்டுதல்கள்',
    guidelinesSub: 'சமநலவெவ, குகுலே கங்கை (அணை), இங்கினியாகல அல்லது உடவளவை நிலையங்களைப் பார்வையிட:',
    step1Title: 'முன்பதிவு (3–4 நாட்கள் முன்)',
    step1Desc: 'குறைந்தது 3 முதல் 4 நாட்களுக்கு முன்பே விண்ணப்பிக்கவும். பார்வை நேரம்: காலை 8:30 – மாலை 4:00.',
    step2Title: 'அதிகாரப்பூர்வ கடிதம் (PDF)',
    step2Desc: 'பங்கேற்பாளர் விவரங்கள் மற்றும் வாகன எண்களுடன் நிறுவனத் தலைப்புக் கடிதத்தை PDF வடிவில் சமர்ப்பிக்கவும்.',
    step3Title: 'பாதுகாப்பு அனுமதி & சுற்றுலா',
    step3Desc: 'இரத்தினபுரி DGM அலுவலக அனுமதி பெற்ற பின், செல்லுபடியாகும் அடையாள அட்டையுடன் வருகை தரவும்.',
    contactBannerTitle: 'தொடர்பு கொள்ள',
    adminOfficeTitle: 'நிர்வாக அலுவலகம்',
    adminOfficeSub: 'துணைப் பொது மேலாளர் அலுவலகம் (சமநல வளாகம்)',
    adminOfficeLine1: 'சமநல நீர்மின் வளாகம், Electricity Generation Lanka (Pvt) Ltd,',
    adminOfficeLine2: 'இல: 158/5, நியூ டவுன், இரத்தினபுரி,',
    adminOfficeLine3: 'இலங்கை',
    partnersHead: 'மின்சாரத் துறை',
    cHqLbl: 'தலைமையகம்:',
    cHqVal: 'இல: 158/5, நியூ டவுன், இரத்தினபுரி, இலங்கை',
    cPhoneLbl: 'தொலைபேசி:',
    cEmailLbl: 'மின்னஞ்சல்:',
    cDeskLbl: 'தொலைநகல்:',
    footerAbout: 'Electricity Generation Lanka (Pvt) Ltd (EGL) கீழ் சமநலவெவ, குகுலே கங்கை, உமா ஓயா, இங்கினியாகல மற்றும் உடவளவை நிலையங்களை இயக்கி தூய மின்சாரத்தை வழங்குகிறது.',
    footerCopy: '© 2026 சமநல நீர்மின் வளாகம். Electricity Generation Lanka (Pvt) Ltd (EGL) • இலங்கை.'
  }
};

// ==========================================
// 2. SAMANALA COMPLEX STATIONS DATASET
// ==========================================
const STATIONS_DATA = [
  {
    id: 'SMW',
    name: 'Samanalawewa Hydro Power Station',
    nameSi: 'සමනලවැව ජල විදුලි බලාගාරය',
    nameTa: 'சமநலவெவ நீர்மின் நிலையம்',
    type: 'hydro',
    category: 'Major Hydro',
    categorySi: 'ප්‍රධාන ජල විදුලි',
    categoryTa: 'பிரதான நீர்மின்',
    capacity: '120 MW',
    capacityNum: 120,
    units: 2,
    unitCapacity: '2 × 60 MW',
    turbines: '2 × Vertical Francis Turbines',
    head: '320 m (Gross) / 293 m (Rated)',
    location: 'Belihuloya / Balangoda, Sabaragamuwa Province',
    commissioned: '1992',
    damType: 'Rockfill Dam with Central Clay Core (100m High, 530m Crest)',
    reservoir: 'Samanalawewa Reservoir (218 MCM Active Storage)',
    annualTargetGwh: '405 GWh',
    dailyGenGwh: 1.900,
    annualGenGwh: 382.500,
    currentMw: 60.0,
    statusUnits: ['PO', 'R'],
    img: 'images/Samanalaweva/1.jpg',
    imgCaption: 'Samanalawewa Dam, Reservoir & Belihuloya Valley',
    imgCaptionSi: 'සමනලවැව වේල්ල, ජලාශය හා බෙලිහුල්ඔය නිම්නය',
    imgCaptionTa: 'சமநலவெவ அணை, நீர்த்தேக்கம் & பெலிஹுல்ஓயா பள்ளத்தாக்கு',
    description: 'Flagship 120 MW storage hydroelectric station on the Walawe Ganga near Belihuloya. Equipped with two 60 MW Francis turbines delivering vital peaking power to the southern and national transmission grid.',
    specsDetails: [
      { label: 'Installed Capacity', val: '120 MW (2 × 60 MW Vertical Francis Units)' },
      { label: 'Expected Annual Energy', val: '405 GWh Average Annual Generation' },
      { label: 'Commissioned Year', val: '1992' },
      { label: 'Geographic Location', val: 'Belihuloya / Balangoda, Ratnapura District, Sabaragamuwa Province' },
      { label: 'Dam Structure', val: 'Rockfill Dam with Central Clay Core, 100 m High, 530 m Crest Length' },
      { label: 'Reservoir Capacity', val: '218 MCM Active Storage • FSL: 460.00 m MSL • MOL: 424.00 m MSL' },
      { label: 'Headrace Tunnel', val: '5.1 km Concrete-Lined Tunnel with Surge Chamber' },
      { label: 'Rated Hydraulic Head', val: '293 m Rated / 320 m Gross Head' }
    ],
    specsDetailsSi: [
      { label: 'ස්ථාපිත ධාරිතාව', val: '120 MW (60 MW සිරස් ෆ්‍රැන්සිස් ඒකක 2ක්)' },
      { label: 'අපේක්ෂිත වාර්ෂික විදුලිය', val: '405 GWh සාමාන්‍ය වාර්ෂික ජනනය' },
      { label: 'මෙහෙයුම් ඇරඹි වර්ෂය', val: '1992' },
      { label: 'පිහිටීම', val: 'බෙලිහුල්ඔය / බලන්ගොඩ, රත්නපුර දිස්ත්‍රික්කය' },
      { label: 'වේල්ලේ ව්‍යුහය', val: 'මැටි හරය සහිත ගල් පිරවුම් වේල්ල (උස 100m, දිග 530m)' },
      { label: 'ජලාශ ධාරිතාව', val: '218 MCM සක්‍රීය ධාරිතාව • FSL: 460.00 m MSL' }
    ],
    specsDetailsTa: [
      { label: 'நிறுவப்பட்ட திறன்', val: '120 MW (2 × 60 MW செங்குத்து பிரான்சிஸ் அலகுகள்)' },
      { label: 'எதிர்பார்க்கப்படும் ஆண்டு ஆற்றல்', val: '405 GWh சராசரி ஆண்டு உற்பத்தி' },
      { label: 'இயக்கத் தொடங்கப்பட்ட ஆண்டு', val: '1992' },
      { label: 'அமைவிடம்', val: 'பெலிஹுல்ஓயா / பலாங்கொடை, இரத்தினபுரி மாவட்டம்' },
      { label: 'அணை அமைப்பு', val: '100 மீ உயரம், 530 மீ உச்சி நீளம் கொண்ட பாறை நிரப்பு அணை' },
      { label: 'நீர்த்தேக்க கொள்ளளவு', val: '218 MCM செயலில் உள்ள சேமிப்பு • FSL: 460.00 m MSL' }
    ],
    paragraphs: [
      'Samanalawewa Hydro Power Station is the primary storage-backed power plant in the Samanala Hydro Power Complex, situated across the upper Walawe Ganga basin near Belihuloya in the Ratnapura District.',
      'Water impounded by the 100-meter-high clay-core rockfill dam is conveyed through a 5.1 km headrace tunnel to drive two 60 MW vertical shaft Francis turbines, supplying reliable peaking and base-load electricity.',
      'Educational visits to Samanalawewa Power Station are open to schools, universities, and institutions with prior approval from the DGM Office in Ratnapura (3–4 days in advance).'
    ],
    paragraphsSi: [
      'සමනලවැව ජල විදුලි බලාගාරය රත්නපුර දිස්ත්‍රික්කයේ බෙලිහුල්ඔය ආශ්‍රිතව වලවේ ගඟ ඉහළ ද්‍රෝණියේ පිහිටි සමනල සංකීර්ණයේ ප්‍රධාන ජලාශගත බලාගාරයයි.',
      'මීටර් 100ක් උසැති වේල්ල මඟින් රඳවා ගන්නා ජලය කිලෝමීටර් 5.1ක උමඟක් හරහා ගෙනගොස් මෙගාවොට් 60 බැගින් වූ ෆ්‍රැන්සිස් ටර්බයින 2ක් මඟින් විදුලිය උත්පාදනය කෙරේ.'
    ],
    paragraphsTa: [
      'சமநலவெவ நீர்மின் நிலையம் இரத்தினபுரி மாவட்டத்தில் பெலிஹுல்ஓயா அருகே மேல் வளவை கங்கைப் படுகையில் அமைந்துள்ள சமநல வளாகத்தின் முதன்மை சேமிப்பு மின் நிலையமாகும்.',
      '100 மீட்டர் உயர அணையால் தேக்கப்படும் நீர் 5.1 கி.மீ சுரங்கப்பாதை வழியாக தலா 60 மெகாவாட் கொண்ட இரண்டு பிரான்சிஸ் விசையாழிகளை இயக்கி 120 மெகாவாட் மின்சாரத்தை உற்பத்தி செய்கிறது.'
    ],
    gallery: [
      {
        img: 'images/Samanalaweva/1.jpg',
        caption: 'Samanalawewa Reservoir & Upper Walawe Catchment',
        captionSi: 'සමනලවැව ජලාශය හා ඉහළ වලවේ පෝෂක ප්‍රදේශය',
        captionTa: 'சமநலவெவ நீர்த்தேக்கம் மற்றும் மேல் வளவை நீரேந்து பகுதி'
      },
      {
        img: 'images/Samanalaweva/2.jpg',
        caption: 'Samanalawewa Powerhouse & Switchyard',
        captionSi: 'සමනලවැව විදුලි බලාගාරය හා ස්විචිංග් අංගනය',
        captionTa: 'சமநலவெவ மின் நிலையம் மற்றும் சுவிட்ச்யார்டு'
      }
    ]
  },
  {
    id: 'KUK',
    name: 'Kukule Ganga Hydro Power Station',
    nameSi: 'කුකුළේ ගඟ ජල විදුලි බලාගාරය',
    nameTa: 'குகுலே கங்கை நீர்மின் நிலையம்',
    type: 'hydro',
    category: 'Run-of-River Hydro',
    categorySi: 'ධාවන-ගංගා ජල විදුලි',
    categoryTa: 'நதி ஓட்ட நீர்மின்',
    capacity: '70 MW',
    capacityNum: 70,
    units: 2,
    unitCapacity: '2 × 35 MW',
    turbines: '2 × Vertical Francis Turbines',
    head: '185 m (Rated Hydraulic Head)',
    location: 'Molkawa / Kalawana, Ratnapura & Kalutara Border',
    commissioned: '2003 (JBIC Japan Assistance)',
    damType: 'Concrete Gravity Dam (22m High, 110m Crest)',
    reservoir: 'Kukule Ganga Pondage (1.6 MCM)',
    annualTargetGwh: '317 GWh',
    dailyGenGwh: 0.828,
    annualGenGwh: 298.400,
    currentMw: 0.0,
    statusUnits: ['PO', 'PO'],
    img: 'images/Kukule/1.jpeg',
    imgCaption: 'Kukule Ganga Concrete Gravity Dam & Spillway',
    imgCaptionSi: 'කුකුළේ ගඟ කොන්ක්‍රීට් වේල්ල හා පිටවාන',
    imgCaptionTa: 'குகுலே கங்கை கான்கிரீட் அணை மற்றும் கசிவுப்பாதை',
    description: 'High-efficiency 70 MW run-of-river underground hydroelectric project harnessing the Kalu Ganga tributary in the wet zone. Features a 5.7 km headrace tunnel and underground powerhouse.',
    specsDetails: [
      { label: 'Installed Capacity', val: '70 MW (2 × 35 MW Francis Units)' },
      { label: 'Annual Energy Target', val: '317 GWh Clean Run-of-River Energy' },
      { label: 'Commissioned Year', val: '2003 (Funded by JBIC Japan)' },
      { label: 'Dam Structure', val: 'Concrete Gravity Dam across Kukule Ganga (22 m High)' },
      { label: 'Headrace Tunnel', val: '5.7 km Underground Tunnel • Rated Head: 185 m' },
      { label: 'Visitor Policy', val: 'Dam Visits Only (Underground powerhouse restricted)' }
    ],
    specsDetailsSi: [
      { label: 'ස්ථාපිත ධාරිතාව', val: '70 MW (35 MW ෆ්‍රැන්සිස් ඒකක 2ක්)' },
      { label: 'වාර්ෂික ඉලක්කය', val: '317 GWh පිරිසිදු බලශක්තිය' },
      { label: 'මෙහෙයුම් ඇරඹි වර්ෂය', val: '2003 (ජපාන JBIC ආධාර)' },
      { label: 'වේල්ලේ ව්‍යුහය', val: 'කොන්ක්‍රීට් ගුරුත්ව වේල්ල (උස 22m)' },
      { label: 'නැරඹුම් ප්‍රතිපත්තිය', val: 'වේල්ල නැරඹීම සඳහා පමණක් විවෘතයි' }
    ],
    specsDetailsTa: [
      { label: 'நிறுவப்பட்ட திறன்', val: '70 MW (2 × 35 MW பிரான்சிஸ் அலகுகள்)' },
      { label: 'ஆண்டு ஆற்றல் இலக்கு', val: '317 GWh தூய நதி ஓட்ட மின்சாரம்' },
      { label: 'இயக்கத் தொடங்கப்பட்ட ஆண்டு', val: '2003 (ஜப்பான் JBIC உதவி)' },
      { label: 'அணை அமைப்பு', val: 'கான்கிரீட் ஈர்ப்பு அணை (22 மீ உயரம்)' },
      { label: 'பார்வையாளர் விதி', val: 'அணைப் பார்வை மட்டும் அனுமதிக்கப்படும்' }
    ],
    paragraphs: [
      'Kukule Ganga Hydro Power Station is a 70 MW run-of-river installation located in the wet zone rainforest catchment along the Kukule Ganga, a major tributary of the Kalu Ganga.',
      'Because of abundant year-round rainfall in the Sinharaja-adjacent catchment, Kukule Ganga achieves one of the highest capacity factors in Sri Lanka’s hydropower fleet.',
      'For public and educational visitors, guided observation is permitted at the Kukule Ganga Dam site only with prior clearance.'
    ],
    paragraphsSi: [
      'කුකුළේ ගඟ ජල විදුලි බලාගාරය තෙත් කලාපීය කළු ගංගා ද්‍රෝණියේ පිහිටි මෙගාවොට් 70ක ධාවන-ගංගා (Run-of-river) භූගත බලාගාරයකි.',
      'වසර පුරා ලැබෙන වර්ෂාපතනය හේතුවෙන් ඉහළ ධාරිතා සාධකයකින් ක්‍රියාත්මක වන මෙහි සංචාරකයින්ට වේල්ල නැරඹීම සඳහා පමණක් අවසර ලබා දෙනු ලැබේ.'
    ],
    paragraphsTa: [
      'குகுலே கங்கை நீர்மின் நிலையம் ஈர வலய களு கங்கைப் படுகையில் அமைந்துள்ள 70 மெகாவாட் நதி ஓட்ட நிலத்தடி மின் நிலையமாகும்.',
      'பார்வையாளர்கள் முன் அனுமதியுடன் அணைப் பகுதியை மட்டுமே பார்வையிட அனுமதிக்கப்படுகிறார்கள்.'
    ],
    gallery: [
      {
        img: 'images/Kukule/1.jpeg',
        caption: 'Kukule Ganga Diversion Dam & Spillway Gates',
        captionSi: 'කුකුළේ ගඟ හැරවුම් වේල්ල හා පිටවාන් දොරටු',
        captionTa: 'குகுலே கங்கை அணை மற்றும் கசிவுப்பாதை வாயில்கள்'
      },
      {
        img: 'images/Kukule/2.jpg',
        caption: 'Kukule Ganga Reservoir & Catchment',
        captionSi: 'කුකුළේ ගඟ ජලාශය හා ජල පෝෂක ප්‍රදේශය',
        captionTa: 'குகுலே கங்கை நீர்த்தேக்கம் & நீரேந்து பகுதி'
      }
    ]
  },
  {
    id: 'UMA',
    name: 'Uma Oya Hydro Power Station',
    nameSi: 'උමා ඔය ජල විදුලි බලාගාරය',
    nameTa: 'உமா ஓயா நீர்மின் நிலையம்',
    type: 'hydro',
    category: 'Major Hydro',
    categorySi: 'ප්‍රධාන ජල විදුලි',
    categoryTa: 'பிரதான நீர்மின்',
    capacity: '120 MW',
    capacityNum: 120,
    units: 2,
    unitCapacity: '2 × 60 MW',
    turbines: '2 × Vertical Pelton Turbines',
    head: '725 m (Highest Pelton Head in Sri Lanka)',
    location: 'Karandagolla / Ella, Badulla District (Uva Province)',
    commissioned: '2024',
    damType: 'Puhulpola RCC Dam & Dyraaba Concrete Arch-Gravity Dam',
    reservoir: 'Puhulpola & Dyraaba Reservoirs (8.5 MCM)',
    annualTargetGwh: '231 GWh',
    dailyGenGwh: 0.000,
    annualGenGwh: 265.200,
    currentMw: 0.0,
    statusUnits: ['PO', 'PO'],
    img: 'images/Umaya%20Oya/Umaoya.jpg',
    imgCaption: 'Uma Oya High-Head Mountain Waterway & Uva Escarpment',
    imgCaptionSi: 'උමා ඔය කඳුකර ජල මාර්ගය හා ඌව නිම්නය',
    imgCaptionTa: 'உமா ஓயா உயர்-தலை மலை நீர்வழி மற்றும் ஊவா பள்ளத்தாக்கு',
    description: 'Sri Lanka’s newest 120 MW multi-purpose trans-basin hydroelectric project featuring a record 725-meter vertical Pelton drop from Dyraaba to the underground powerhouse at Karandagolla.',
    specsDetails: [
      { label: 'Installed Capacity', val: '120 MW (2 × 60 MW Vertical Pelton Turbines)' },
      { label: 'Hydraulic Head', val: '725 m (Highest Pelton Head in Sri Lanka)' },
      { label: 'Annual Energy Output', val: '231 GWh + Trans-Basin Irrigation Transfer' },
      { label: 'Commissioned Year', val: '2024' },
      { label: 'Dams & Reservoirs', val: 'Puhulpola Dam & Dyraaba Reservoir (FSL: 1175 m MSL)' },
      { label: 'Headrace Tunnel', val: '15.2 km Subterranean Transfer Tunnel + 628 m Vertical Shaft' },
      { label: 'Visitor Status', val: 'Currently restricted / unavailable due to maintenance' }
    ],
    specsDetailsSi: [
      { label: 'ස්ථාපිත ධාරිතාව', val: '120 MW (60 MW පෙල්ටන් ටර්බයින 2ක්)' },
      { label: 'ජල පීඩන උස (Head)', val: 'මීටර් 725 (ශ්‍රී ලංකාවේ ඉහළම පෙල්ටන් හිස)' },
      { label: 'වාර්ෂික විදුලිය', val: '231 GWh + දකුණු පළාතට වාරි ජල සැපයුම' },
      { label: 'මෙහෙයුම් ඇරඹි වර්ෂය', val: '2024' },
      { label: 'නැරඹුම් තත්ත්වය', val: 'නඩත්තු කටයුතු හේතුවෙන් දැනට සංචාර අත්හිටුවා ඇත' }
    ],
    specsDetailsTa: [
      { label: 'நிறுவப்பட்ட திறன்', val: '120 MW (2 × 60 MW செங்குத்து பெல்டன் விசையாழிகள்)' },
      { label: 'ஹைட்ராலிக் தலை', val: '725 மீ (இலங்கையின் மிக உயர்ந்த பெல்டன் வீழ்ச்சி)' },
      { label: 'ஆண்டு மின் உற்பத்தி', val: '231 GWh + தென் மாகாண நீர்ப்பாசன நீர் மாற்றம்' },
      { label: 'இயக்கத் தொடங்கப்பட்ட ஆண்டு', val: '2024' },
      { label: 'பார்வை நிலை', val: 'பராமரிப்பு காரணமாக தற்போது பார்வையிட அனுமதி இல்லை' }
    ],
    paragraphs: [
      'Uma Oya Multipurpose Development Project diverts excess water from the central highlands (Puhulpola and Dyraaba reservoirs) through a 15.2 km tunnel to an underground powerhouse at Karandagolla near Ella.',
      'Utilizing two 60 MW vertical Pelton turbines operating under a 725-meter head, the station injects 120 MW into the national grid while discharging tailrace water to the Kirindi Oya basin for agriculture.',
      'Please note: Public educational visits to Uma Oya Power Station are currently unavailable due to ongoing technical and maintenance schedules.'
    ],
    paragraphsSi: [
      'උමා ඔය බහුකාර්ය ව්‍යාපෘතිය මධ්‍යම කඳුකරයේ පුහුල්පොල සහ ඩයරාබා ජලාශවල ජලය කිලෝමීටර් 15.2ක උමඟකින් ගෙනවිත් කරඳගොල්ල භූගත බලාගාරයේදී මීටර් 725ක උසකින් පෙල්ටන් ටර්බයින 2ක් මඟින් මෙගාවොට් 120ක් ජනනය කරයි.',
      'සටහන: නඩත්තු කටයුතු හේතුවෙන් උමා ඔය බලාගාරය නැරඹීම දැනට සීමා කර ඇත.'
    ],
    paragraphsTa: [
      'உமா ஓயா பல்நோக்கு திட்டம் புஹுல்பொல மற்றும் டைராபா நீர்த்தேக்கங்களிலிருந்து 15.2 கி.மீ சுரங்கப்பாதை வழியாக நீரைக் கொண்டு சென்று கரந்தகொல்ல நிலத்தடி மின் நிலையத்தில் 120 மெகாவாட் மின்சாரத்தை உற்பத்தி செய்கிறது.',
      'குறிப்பு: பராமரிப்பு பணிகள் காரணமாக உமா ஓயா மின் நிலையப் பார்வை தற்போது நிறுத்தி வைக்கப்பட்டுள்ளது.'
    ],
    gallery: [
      {
        img: 'images/Umaya%20Oya/Umaoya.jpg',
        caption: 'Uma Oya Hydro Power Complex',
        captionSi: 'උමා ඔය ජල විදුලි සංකීර්ණය',
        captionTa: 'உமா ஓயா நீர்மின் வளாகம்'
      },
      {
        img: 'images/Umaya%20Oya/1.jpg',
        caption: 'Highland Catchment & Reservoir Infrastructure',
        captionSi: 'කඳුකර ජල පෝෂක හා ජලාශ පද්ධතිය',
        captionTa: 'மலைப்பகுதி நீரேந்து மற்றும் நீர்த்தேக்க கட்டமைப்பு'
      },
      {
        img: 'images/Umaya%20Oya/2.jpeg',
        caption: 'Uma Oya Powerhouse & Switchyard',
        captionSi: 'උමා ඔය බලාගාරය හා ස්විචිංග් අංගනය',
        captionTa: 'உமா ஓயா மின் நிலையம் மற்றும் சுவிட்ச்யார்டு'
      }
    ]
  },
  {
    id: 'ING',
    name: 'Inginiyagala Hydro Power Station',
    nameSi: 'ඉඟිනියාගල ජල විදුලි බලාගාරය',
    nameTa: 'இங்கினியாகல நீர்மின் நிலையம்',
    type: 'cascade',
    category: 'Multi-Purpose Hydro',
    categorySi: 'බහුකාර්ය ජල විදුලි',
    categoryTa: 'பல்நோக்கு நீர்மின்',
    capacity: '11.25 MW',
    capacityNum: 11.25,
    units: 4,
    unitCapacity: '4 × ~2.8 MW',
    turbines: '4 × Francis Turbines (2 Phases)',
    head: '27 m (Rated Head)',
    location: 'Inginiyagala, Ampara District, Eastern Province',
    commissioned: '1952 (Gal Oya Development Scheme)',
    damType: 'Earthfill Dam across Gal Oya (Senanayake Samudraya)',
    reservoir: 'Senanayake Samudraya (950 MCM Total Capacity)',
    annualTargetGwh: '42 GWh',
    dailyGenGwh: 0.000,
    annualGenGwh: 46.800,
    currentMw: 5.6,
    statusUnits: ['FO', 'FO', 'R', 'R'],
    img: 'images/iginiyagala/1.jpg',
    imgCaption: 'Senanayake Samudraya & Inginiyagala Dam Basin',
    imgCaptionSi: 'සේනානායක සමුද්‍රය හා ඉඟිනියාගල වේල්ල',
    imgCaptionTa: 'சேனாநாயக்க சமுத்திரம் & இங்கினியாகல அணை',
    description: 'Historic multi-purpose hydro station below Senanayake Samudraya (Gal Oya), Sri Lanka’s largest irrigation reservoir. Integrates clean electricity generation with Eastern Province agriculture.',
    specsDetails: [
      { label: 'Installed Capacity', val: '11.25 MW (4 Francis Units across two phases)' },
      { label: 'Reservoir', val: 'Senanayake Samudraya (950 MCM • FSL: 79.25 m MSL)' },
      { label: 'Commissioned Year', val: '1952 (Gal Oya Scheme)' },
      { label: 'Location', val: 'Inginiyagala, Ampara District, Eastern Province' },
      { label: 'Primary Role', val: 'Irrigation Release Regulation & Regional Base Power' }
    ],
    specsDetailsSi: [
      { label: 'ස්ථාපිත ධාරිතාව', val: '11.25 MW (ෆ්‍රැන්සිස් ඒකක 4ක්)' },
      { label: 'ජලාශය', val: 'සේනානායක සමුද්‍රය (950 MCM)' },
      { label: 'මෙහෙයුම් ඇරඹි වර්ෂය', val: '1952 (ගල් ඔය ව්‍යාපාරය)' },
      { label: 'පිහිටීම', val: 'ඉඟිනියාගල, අම්පාර දිස්ත්‍රික්කය' }
    ],
    specsDetailsTa: [
      { label: 'நிறுவப்பட்ட திறன்', val: '11.25 MW (4 பிரான்சிஸ் அலகுகள்)' },
      { label: 'நீர்த்தேக்கம்', val: 'சேனாநாயக்க சமுத்திரம் (950 MCM)' },
      { label: 'இயக்கத் தொடங்கப்பட்ட ஆண்டு', val: '1952 (கல் ஓயா திட்டம்)' },
      { label: 'அமைவிடம்', val: 'இங்கினியாகல, அம்பாறை மாவட்டம்' }
    ],
    paragraphs: [
      'Constructed as part of the landmark Gal Oya Development Scheme in 1952, Inginiyagala Power Station is one of Sri Lanka’s pioneering multi-purpose hydroelectric installations.',
      'Situated at the foot of Senanayake Samudraya—Sri Lanka’s largest reservoir by surface area and storage—the station generates clean power from controlled irrigation water releases.'
    ],
    paragraphsSi: [
      '1952 දී ගල් ඔය සංවර්ධන ව්‍යාපාරය යටතේ ඉදිකරන ලද ඉඟිනියාගල බලාගාරය ශ්‍රී ලංකාවේ පැරණිතම බහුකාර්ය ජල විදුලි බලාගාරයකි.',
      'සේනානායක සමුද්‍රයෙන් වාරිමාර්ග සඳහා මුදාහරින ජලය උපයෝගී කරගනිමින් නැගෙනහිර පළාතට විදුලිය සපයයි.'
    ],
    paragraphsTa: [
      '1952 இல் கல் ஓயா அபிவிருத்தித் திட்டத்தின் கீழ் கட்டப்பட்ட இங்கினியாகல மின் நிலையம் இலங்கையின் முன்னோடி பல்நோக்கு நீர்மின் நிலையங்களில் ஒன்றாகும்.',
      'சேனாநாயக்க சமுத்திரத்திலிருந்து நீர்ப்பாசனத்திற்காக வெளியேற்றப்படும் நீரின் மூலம் தூய மின்சாரத்தை உற்பத்தி செய்கிறது.'
    ],
    gallery: [
      {
        img: 'images/iginiyagala/1.jpg',
        caption: 'Senanayake Samudraya & Inginiyagala Power Station',
        captionSi: 'සේනානායක සමුද්‍රය හා ඉඟිනියාගල බලාගාරය',
        captionTa: 'சேனாநாயக்க சமுத்திரம் & இங்கினியாகல மின் நிலையம்'
      },
      {
        img: 'images/iginiyagala/2.jpg',
        caption: 'Inginiyagala Dam & Spillway View',
        captionSi: 'ඉඟිනියාගල වේල්ල හා පිටවාන් දසුන',
        captionTa: 'இங்கினியாகல அணை மற்றும் கசிவுப்பாதை காட்சி'
      }
    ]
  },
  {
    id: 'UDA',
    name: 'Udawalawa Hydro Power Station',
    nameSi: 'උඩවලව ජල විදුලි බලාගාරය',
    nameTa: 'உடவளவை நீர்மின் நிலையம்',
    type: 'cascade',
    category: 'Irrigation & Hydro',
    categorySi: 'වාරිමාර්ග හා ජල විදුලි',
    categoryTa: 'நீர்ப்பாசனம் & நீர்மின்',
    capacity: '6 MW',
    capacityNum: 6,
    units: 3,
    unitCapacity: '3 × 2 MW',
    turbines: 'Vertical Hydro Units (2 MW each)',
    head: '21 m (Rated Head)',
    location: 'Udawalawa, Ratnapura / Monaragala Border',
    commissioned: '1969',
    damType: 'Earthfill & Concrete Spillway Dam (3.9 km Bund)',
    reservoir: 'Udawalawa Reservoir (268 MCM Active Storage)',
    annualTargetGwh: '18 GWh',
    dailyGenGwh: 0.000,
    annualGenGwh: 31.900,
    currentMw: 0.0,
    statusUnits: ['FO', 'FO', 'FO'],
    img: 'images/Udawalava/1.jpeg',
    imgCaption: 'Udawalawa Reservoir & Walawe Downstream Regulator',
    imgCaptionSi: 'උඩවලව ජලාශය හා වලවේ පහළ නියාමකය',
    imgCaptionTa: 'உடவளவை நீர்த்தேக்கம் & வளவை கீழ் ஒழுங்குமுறை',
    description: 'Downstream irrigation-integrated hydro station at the Udawalawa Dam on the Walawe Ganga. Converts scheduled agricultural water releases into steady clean electricity.',
    specsDetails: [
      { label: 'Installed Capacity', val: '6 MW (2 MW Units • ~4 MW Active Rating)' },
      { label: 'Reservoir', val: 'Udawalawa Reservoir (268 MCM • FSL: 88.40 m MSL)' },
      { label: 'Commissioned Year', val: '1969' },
      { label: 'Location', val: 'Udawalawa, Sabaragamuwa / Uva Border' },
      { label: 'Operation Mode', val: 'Synchronized with Walawe Right & Left Bank Irrigation Releases' }
    ],
    specsDetailsSi: [
      { label: 'ස්ථාපිත ධාරිතාව', val: '6 MW (2 MW ඒකක)' },
      { label: 'ජලාශය', val: 'උඩවලව ජලාශය (268 MCM)' },
      { label: 'මෙහෙයුම් ඇරඹි වර්ෂය', val: '1969' },
      { label: 'පිහිටීම', val: 'උඩවලව, රත්නපුර / මොණරාගල සීමාව' }
    ],
    specsDetailsTa: [
      { label: 'நிறுவப்பட்ட திறன்', val: '6 MW (2 MW அலகுகள்)' },
      { label: 'நீர்த்தேக்கம்', val: 'உடவளவை நீர்த்தேக்கம் (268 MCM)' },
      { label: 'இயக்கத் தொடங்கப்பட்ட ஆண்டு', val: '1969' },
      { label: 'அமைவிடம்', val: 'உடவளவை, இரத்தினபுரி / மொனராகலை எல்லை' }
    ],
    paragraphs: [
      'Located immediately below the Udawalawa Reservoir bund across the Walawe Ganga, Udawalawa Hydro Power Station utilizes water released from upstream Samanalawewa and local catchment inflows.',
      'By generating electricity directly from scheduled irrigation discharges to the Walawe basin farmlands, the plant maximizes energy recovery without any extra water consumption.'
    ],
    paragraphsSi: [
      'වලවේ ගඟ හරහා ඉදිකර ඇති උඩවලව ජලාශ වේල්ල පාමුල පිහිටි මෙම බලාගාරය, ගොවිබිම් සඳහා නිකුත් කරන වාරි ජලයෙන් අඛණ්ඩව විදුලිය නිපදවයි.'
    ],
    paragraphsTa: [
      'வளவை கங்கையின் குறுக்கே உடவளவை நீர்த்தேக்கத்திற்கு கீழே அமைந்துள்ள இந்நிலையம், விவசாய நீர்ப்பாசனத்திற்காக திறக்கப்படும் நீரிலிருந்து மின்சாரம் உற்பத்தி செய்கிறது.'
    ],
    gallery: [
      {
        img: 'images/Udawalava/1.jpeg',
        caption: 'Udawalawa Reservoir Basin & Power Station',
        captionSi: 'උඩවලව ජලාශය හා විදුලි බලාගාරය',
        captionTa: 'உடவளவை நீர்த்தேக்கம் மற்றும் மின் நிலையம்'
      },
      {
        img: 'images/Udawalava/2.jpeg',
        caption: 'Udawalawa Dam & Spillway Gates',
        captionSi: 'උඩවලව වේල්ල හා පිටවාන් දොරටු',
        captionTa: 'உடவளவை அணை மற்றும் கசிவுப்பாதை வாயில்கள்'
      },
      {
        img: 'images/Udawalava/3.jpeg',
        caption: 'Udawalawa Powerhouse & Downstream Canal',
        captionSi: 'උඩවලව බලාගාරය හා පහළ ඇළ මාර්ගය',
        captionTa: 'உடவளவை மின் நிலையம் மற்றும் கீழ் கால்வாய்'
      }
    ]
  }
];

// ==========================================
// 3. LANGUAGE & SPA VIEW CONTROLLER
// ==========================================
function setLanguage(lang) {
  if (!TRANSLATIONS[lang]) lang = 'en';
  currentLang = lang;
  localStorage.setItem('samanala_lang', lang);

  const t = TRANSLATIONS[lang];
  document.title = t.pageTitle;

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (t[key]) {
      if (key === 'heroTitle' || key === 'heroWelcomeTitle' || key === 'aboutLeadershipDesc') {
        el.innerHTML = t[key];
      } else {
        el.innerText = t[key];
      }
    }
  });

  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-lang') === lang);
  });

  renderTelemetryTable();
  renderGenerationBreakdownTable();
  renderStationsGrid();

  if (isStationViewActive) {
    renderStationDetailsView(currentStationId);
  } else if (isContactViewActive) {
    document.title = (t.contactBannerTitle || 'Contact Us') + ' | Samanala Complex';
  } else if (isNewsViewActive) {
    document.title = (t.newsBannerTitle || 'Latest News') + ' | Samanala Complex';
  } else if (isVisitUsViewActive) {
    document.title = (t.visitBannerTitle || 'Visit Us') + ' | Samanala Complex';
  }
}

function initLanguageSwitchers() {
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      setLanguage(btn.getAttribute('data-lang'));
    });
  });
}

function updateNavActive(activeId) {
  ['navHomeLink', 'navStationsLink', 'navNewsLink', 'navVisitUsLink', 'navContactsLink'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('active', id === activeId);
  });
}

function hideAllSpaViews() {
  ['homeViewContainer', 'stationViewContainer', 'contactViewContainer', 'newsViewContainer', 'visitUsViewContainer'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  });
}

window.openStationPage = function (stationId, pushHistory = true) {
  if (!stationId) stationId = 'SMW';
  stationId = stationId.toUpperCase();
  currentStationId = stationId;
  isStationViewActive = true;
  isContactViewActive = false;
  isNewsViewActive = false;
  isVisitUsViewActive = false;

  hideAllSpaViews();
  const el = document.getElementById('stationViewContainer');
  if (el) el.style.display = 'block';

  updateNavActive('navStationsLink');
  if (pushHistory) history.pushState({ stationId }, '', '#station/' + stationId);

  renderStationDetailsView(stationId);
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

window.showHomeView = function (targetAnchor = null, pushHistory = true) {
  isStationViewActive = false;
  isContactViewActive = false;
  isNewsViewActive = false;
  isVisitUsViewActive = false;

  hideAllSpaViews();
  const el = document.getElementById('homeViewContainer');
  if (el) el.style.display = 'block';

  updateNavActive('navHomeLink');
  const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
  document.title = t.pageTitle;

  if (pushHistory) history.pushState(null, '', targetAnchor || '#home');

  if (targetAnchor) {
    const target = document.querySelector(targetAnchor);
    if (target) setTimeout(() => target.scrollIntoView({ behavior: 'smooth' }), 50);
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
};

window.showNewsView = function (pushHistory = true) {
  isStationViewActive = false;
  isContactViewActive = false;
  isNewsViewActive = true;
  isVisitUsViewActive = false;

  hideAllSpaViews();
  const el = document.getElementById('newsViewContainer');
  if (el) el.style.display = 'block';

  updateNavActive('navNewsLink');
  const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
  document.title = (t.newsBannerTitle || 'Latest News') + ' | Samanala Complex';

  if (pushHistory) history.pushState(null, '', '#news');
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

window.showVisitUsView = function (pushHistory = true) {
  isStationViewActive = false;
  isContactViewActive = false;
  isNewsViewActive = false;
  isVisitUsViewActive = true;

  hideAllSpaViews();
  const el = document.getElementById('visitUsViewContainer');
  if (el) el.style.display = 'block';

  updateNavActive('navVisitUsLink');
  const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
  document.title = (t.visitBannerTitle || 'Visit Us') + ' | Samanala Complex';

  if (pushHistory) history.pushState(null, '', '#visitus');
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

window.showContactView = function (pushHistory = true) {
  isStationViewActive = false;
  isContactViewActive = true;
  isNewsViewActive = false;
  isVisitUsViewActive = false;

  hideAllSpaViews();
  const el = document.getElementById('contactViewContainer');
  if (el) el.style.display = 'block';

  updateNavActive('navContactsLink');
  const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
  document.title = (t.contactBannerTitle || 'Contact Us') + ' | Samanala Complex';

  if (pushHistory) history.pushState(null, '', '#contact');
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

function renderStationDetailsView(stationId) {
  const st = STATIONS_DATA.find(s => s.id === stationId) || STATIONS_DATA[0];
  const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
  const stationName = (currentLang === 'si' && st.nameSi) ? st.nameSi : (currentLang === 'ta' && st.nameTa) ? st.nameTa : st.name;
  const category = (currentLang === 'si' && st.categorySi) ? st.categorySi : (currentLang === 'ta' && st.categoryTa) ? st.categoryTa : st.category;
  const imgCaption = (currentLang === 'si' && st.imgCaptionSi) ? st.imgCaptionSi : (currentLang === 'ta' && st.imgCaptionTa) ? st.imgCaptionTa : (st.imgCaption || st.name);

  document.title = `${stationName} | Samanala Complex`;
  const breadcrumbName = document.getElementById('stationBreadcrumbName');
  if (breadcrumbName) breadcrumbName.innerText = stationName;

  const badgeCat = document.getElementById('stationBadgeCategory');
  if (badgeCat) badgeCat.innerText = category;

  const badgeCap = document.getElementById('stationBadgeCapacity');
  if (badgeCap) badgeCap.innerText = st.capacity;

  const heading = document.getElementById('stationViewHeading');
  if (heading) heading.innerText = stationName.toUpperCase();

  const currentIndex = STATIONS_DATA.findIndex(s => s.id === st.id);
  const prevStation = STATIONS_DATA[(currentIndex - 1 + STATIONS_DATA.length) % STATIONS_DATA.length];
  const nextStation = STATIONS_DATA[(currentIndex + 1) % STATIONS_DATA.length];

  const navPills = document.getElementById('stationViewNavPills');
  if (navPills) {
    navPills.innerHTML = `
      <button class="btn-pill" onclick="openStationPage('${prevStation.id}')">
        <i class="fa-solid fa-chevron-left"></i> ${t.prevStation || 'Prev Station'}
      </button>
      <button class="btn-pill" onclick="openStationPage('${nextStation.id}')">
        ${t.nextStation || 'Next Station'} <i class="fa-solid fa-chevron-right"></i>
      </button>
    `;
  }

  const content = document.getElementById('stationViewContent');
  if (!content) return;

  const specsArray = (currentLang === 'si' && st.specsDetailsSi) ? st.specsDetailsSi
    : (currentLang === 'ta' && st.specsDetailsTa) ? st.specsDetailsTa
      : st.specsDetails;

  const specsListHtml = specsArray.map(item => `<li><strong>${item.label}:</strong> ${item.val}</li>`).join('');

  const paragraphsArray = (currentLang === 'si' && st.paragraphsSi) ? st.paragraphsSi
    : (currentLang === 'ta' && st.paragraphsTa) ? st.paragraphsTa
      : st.paragraphs;

  const paragraphsHtml = paragraphsArray.map(p => `<p>${p}</p>`).join('');

  const galleryHtml = (st.gallery && st.gallery.length > 0) ? `
    <div class="station-gallery-section">
      <h3 class="station-section-heading">
        <i class="fa-solid fa-camera-retro"></i> ${t.galleryTitle || 'Visual Gallery & Infrastructure'}
      </h3>
      <div class="station-gallery-row">
        ${st.gallery.map(g => {
    const cap = (currentLang === 'si' && g.captionSi) ? g.captionSi
      : (currentLang === 'ta' && g.captionTa) ? g.captionTa
        : g.caption;
    return `
            <div class="station-gallery-item">
              <img src="${g.img}" alt="${cap}" loading="lazy" />
              <div class="station-gallery-caption">${cap}</div>
            </div>
          `;
  }).join('')}
      </div>
    </div>
  ` : '';

  const unitChipsHtml = st.statusUnits.map(u => getUnitChipHtml(u)).join(' ');

  const quickChipsHtml = STATIONS_DATA.map(item => {
    const sName = (currentLang === 'si' && item.nameSi) ? item.nameSi : (currentLang === 'ta' && item.nameTa) ? item.nameTa : item.name;
    return `
      <button class="station-quick-chip ${item.id === st.id ? 'active' : ''}" onclick="openStationPage('${item.id}')">
        <i class="fa-solid fa-water"></i>
        <span>${sName} (${item.capacity})</span>
      </button>
    `;
  }).join('');

  const STATION_MAP_DATA = {
    SMW: { coords: '6.58417,80.80806', loc: 'Belihuloya / Balangoda, Sabaragamuwa Province' },
    KUK: { coords: '6.60356,80.28448', loc: 'Molkawa / Kalawana, Kalutara / Ratnapura' },
    UMA: { coords: '6.9140,80.9333', loc: 'Karandagolla / Wellawaya, Uva Province' },
    ING: { coords: '7.2138,81.5432', loc: 'Inginiyagala, Ampara District, Eastern Province' },
    UDA: { coords: '6.43194,80.85056', loc: 'Udawalawa, Ratnapura District' }
  };
  const mapMeta = STATION_MAP_DATA[st.id] || STATION_MAP_DATA.SMW;
  const stationMapHtml = `
    <div class="station-map-section" style="margin-top:28px; background:#ffffff; border:1px solid #e5e7eb; border-radius:16px; overflow:hidden; box-shadow:0 4px 14px rgba(0,0,0,0.04);">
      <div style="background:linear-gradient(135deg, #4b061d 0%, #630826 100%); color:#ffffff; padding:16px 22px; display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px;">
        <div>
          <h3 style="margin:0; font-size:1.15rem; font-weight:800;"><i class="fa-solid fa-map-location-dot" style="margin-right:8px;"></i>${t.stationMapTitle || 'Location & Route Map'}</h3>
          <span style="font-size:0.84rem; opacity:0.9;">${mapMeta.loc} &bull; ${mapMeta.coords.replace(',', ', ')}</span>
        </div>
        <a href="https://www.google.com/maps/dir/?api=1&destination=${mapMeta.coords}" target="_blank" rel="noopener noreferrer" style="display:inline-flex; align-items:center; gap:8px; padding:9px 16px; border-radius:10px; background:#6f9831; color:#ffffff; font-weight:700; font-size:0.86rem; text-decoration:none;">
          <i class="fa-solid fa-diamond-turn-right"></i> ${t.btnGetDirections || 'Get Directions'}
        </a>
      </div>
      <iframe
        src="https://maps.google.com/maps?q=${mapMeta.coords}&z=13&output=embed"
        title="${stationName} Location Map"
        style="width:100%; height:400px; border:none; display:block;"
        loading="lazy"
        referrerpolicy="no-referrer-when-downgrade"
        allowfullscreen>
      </iframe>
    </div>
  `;

  content.innerHTML = `
    <div class="station-top-grid">
      <div class="station-hero-image-wrap">
        <img src="${st.img}" alt="${stationName}" />
        <div class="station-hero-image-overlay">
          <span class="caption-tag"><i class="fa-solid fa-bolt"></i> ${category}</span>
          <div class="caption-title">${imgCaption}</div>
        </div>
      </div>

      <div class="station-specs-panel">
        <div class="station-specs-header-box">
          <span class="station-specs-title"><i class="fa-solid fa-list-check"></i> ${t.specsTitle || 'Technical Specifications'}</span>
          <span class="station-specs-capacity-tag">${st.capacity}</span>
        </div>
        <ul class="station-specs-list">${specsListHtml}</ul>
      </div>
    </div>

    <div class="station-live-telemetry-strip">
      <div class="telemetry-strip-cell">
        <span class="label"><i class="fa-solid fa-tower-broadcast"></i> ${t.liveStatusLabel || 'Real-Time Dispatch'}</span>
        <span class="val text-green">${st.currentMw} MW</span>
      </div>
      <div class="telemetry-strip-cell">
        <span class="label"><i class="fa-solid fa-bolt"></i> ${t.colCapacity || 'Installed Capacity'}</span>
        <span class="val">${st.capacity}</span>
      </div>
      <div class="telemetry-strip-cell">
        <span class="label"><i class="fa-solid fa-chart-line"></i> ${t.kpiAnnual || 'Target Output'}</span>
        <span class="val text-gold">${st.annualTargetGwh}</span>
      </div>
      <div class="telemetry-strip-cell">
        <span class="label"><i class="fa-solid fa-microchip"></i> ${t.unitStatusTitle || 'Unit Machine Status'}</span>
        <div style="display:flex; flex-wrap:wrap; gap:6px; margin-top:4px;">${unitChipsHtml}</div>
      </div>
    </div>

    <div class="station-overview-paragraphs">
      <h3 class="station-section-heading">
        <i class="fa-solid fa-book-open"></i> ${t.overviewTitle || 'Engineering Overview & Operation'}
      </h3>
      ${paragraphsHtml}
    </div>

    ${galleryHtml}

    ${stationMapHtml}

    <div class="station-all-switcher">
      <div class="station-all-switcher-title">
        <i class="fa-solid fa-layer-group"></i> ${t.allStationsTitle || 'Explore Other Samanala Power Stations'}
      </div>
      <div class="station-quick-chips">${quickChipsHtml}</div>
    </div>
  `;
}

function handleRoute() {
  const hash = window.location.hash.toLowerCase();
  const urlParams = new URLSearchParams(window.location.search);
  const paramId = urlParams.get('station') || urlParams.get('id');

  if (hash.startsWith('#station/') || hash.startsWith('#station-')) {
    openStationPage(hash.replace(/^#station[\/-]/, '').toUpperCase(), false);
  } else if (paramId) {
    openStationPage(paramId.toUpperCase(), false);
  } else if (hash === '#news' || hash === '#updates') {
    showNewsView(false);
  } else if (hash === '#visitus' || hash === '#visit' || hash === '#visit-us') {
    showVisitUsView(false);
  } else if (hash === '#contact' || hash === '#contacts') {
    showContactView(false);
  } else if (hash === '#stations') {
    showHomeView('#stations', false);
  } else if (hash === '#telemetry' || hash === '#reservoirs' || hash === '#hero' || hash === '#home') {
    showHomeView(hash, false);
  } else {
    showHomeView(null, false);
  }
}

// ==========================================
// 4. DOMContentLoaded INITIALIZATION
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  try { initLanguageSwitchers(); } catch (e) { console.error('initLanguageSwitchers error:', e); }
  try { setLanguage(currentLang); } catch (e) { console.error('setLanguage error:', e); }
  try { initCharts(); } catch (e) { console.error('initCharts error:', e); }
  try { renderStationsGrid(); } catch (e) { console.error('renderStationsGrid error:', e); }
  try { renderTelemetryTable(); } catch (e) { console.error('renderTelemetryTable error:', e); }
  try { renderGenerationBreakdownTable(); } catch (e) { console.error('renderGenerationBreakdownTable error:', e); }
  try { initStationsCarousel(); } catch (e) { console.error('initStationsCarousel error:', e); }
  try { setupFilterTabs(); } catch (e) { console.error('setupFilterTabs error:', e); }
  try { setupModals(); } catch (e) { console.error('setupModals error:', e); }
  try { setupMobileNav(); } catch (e) { console.error('setupMobileNav error:', e); }
  try { updateLiveTimestamp(); } catch (e) { console.error('updateLiveTimestamp error:', e); }
  try { fetchLiveSamanalaTelemetry(false); } catch (e) { console.error('telemetry init error:', e); }
  setInterval(() => { try { fetchLiveSamanalaTelemetry(false); } catch (e) {} }, 60000);

  window.addEventListener('popstate', handleRoute);
  window.addEventListener('hashchange', handleRoute);
  try { handleRoute(); } catch (e) { console.error('handleRoute error:', e); }

  const heroVid = document.querySelector('.hero-background-video');
  if (heroVid && typeof heroVid.play === 'function') {
    heroVid.play().catch(() => {
      heroVid.muted = true;
      heroVid.play().catch(() => { });
    });
  }
});

// ==========================================
// 5. INFINITE CIRCULAR 5s POWER STATIONS CAROUSEL
// ==========================================
let currentStationSlide = 0;
let stationsAutoPlayTimer = null;
let stationsProgressTimer = null;
let stationsProgressStart = null;
const STATION_AUTOPLAY_INTERVAL = 5000;
let isStationsHovered = false;
let currentFilteredStations = [];
let stationCloneCount = 3;

function initStationsCarousel() {
  const prevBtn = document.getElementById('stationsPrevBtn');
  const nextBtn = document.getElementById('stationsNextBtn');
  const wrapper = document.getElementById('stationsCarouselWrapper');
  const track = document.getElementById('stationsGrid');

  if (prevBtn) prevBtn.addEventListener('click', () => window.prevStationSlide());
  if (nextBtn) nextBtn.addEventListener('click', () => window.nextStationSlide());
  if (track) track.addEventListener('transitionend', handleCarouselTransitionEnd);

  if (wrapper) {
    wrapper.addEventListener('mouseenter', () => {
      isStationsHovered = true;
      pauseStationsAutoPlay();
    });
    wrapper.addEventListener('mouseleave', () => {
      isStationsHovered = false;
      resumeStationsAutoPlay();
    });

    let touchStartX = 0;
    wrapper.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    wrapper.addEventListener('touchend', (e) => {
      const touchEndX = e.changedTouches[0].screenX;
      if (touchStartX - touchEndX > 45) window.nextStationSlide();
      else if (touchEndX - touchStartX > 45) window.prevStationSlide();
    }, { passive: true });
  }

  window.addEventListener('resize', debounce(() => updateStationsCarouselPosition(false), 100));
  startStationsAutoPlay();
}

function handleCarouselTransitionEnd() {
  const N = currentFilteredStations.length;
  if (N <= 1) return;
  if (currentStationSlide >= N) {
    currentStationSlide = currentStationSlide % N;
    updateStationsCarouselPosition(false);
  } else if (currentStationSlide < 0) {
    currentStationSlide = ((currentStationSlide % N) + N) % N;
    updateStationsCarouselPosition(false);
  }
}

window.nextStationSlide = function () {
  if (currentFilteredStations.length <= 1) return;
  currentStationSlide++;
  updateStationsCarouselPosition(true);
  resetStationsAutoPlayProgress();
};

window.prevStationSlide = function () {
  if (currentFilteredStations.length <= 1) return;
  currentStationSlide--;
  updateStationsCarouselPosition(true);
  resetStationsAutoPlayProgress();
};

window.goToStationSlide = function (index) {
  const N = currentFilteredStations.length;
  if (N <= 1) return;
  currentStationSlide = ((index % N) + N) % N;
  updateStationsCarouselPosition(true);
  resetStationsAutoPlayProgress();
};

function updateStationsCarouselPosition(smooth = true) {
  const track = document.getElementById('stationsGrid');
  if (!track) return;
  const cards = track.querySelectorAll('.station-card');
  if (cards.length === 0) return;

  const N = currentFilteredStations.length;
  const cloneOffset = N > 1 ? stationCloneCount : 0;
  const actualIndex = currentStationSlide + cloneOffset;
  const cardRect = cards[0].getBoundingClientRect();
  const gap = parseFloat(window.getComputedStyle(track).gap) || 24;
  const offset = actualIndex * (cardRect.width + gap);

  track.style.transition = smooth ? 'transform 0.65s cubic-bezier(0.25, 1, 0.5, 1)' : 'none';
  track.style.transform = `translateX(-${offset}px)`;
  if (!smooth) void track.offsetHeight;

  const activeDotIndex = N > 0 ? ((currentStationSlide % N) + N) % N : 0;
  document.querySelectorAll('.stations-dot').forEach((dot, idx) => {
    dot.classList.toggle('active', idx === activeDotIndex);
  });
}

function renderStationsDots() {
  const dotsContainer = document.getElementById('stationsDots');
  if (!dotsContainer) return;
  const totalSlides = currentFilteredStations.length;
  if (totalSlides <= 1) {
    dotsContainer.innerHTML = '';
    return;
  }
  const activeDotIndex = ((currentStationSlide % totalSlides) + totalSlides) % totalSlides;
  dotsContainer.innerHTML = Array.from({ length: totalSlides }, (_, i) =>
    `<button class="stations-dot ${i === activeDotIndex ? 'active' : ''}" onclick="goToStationSlide(${i})" aria-label="Slide ${i + 1}"></button>`
  ).join('');
}

function startStationsAutoPlay() {
  stopStationsAutoPlay();
  resetStationsAutoPlayProgress();
  stationsAutoPlayTimer = setInterval(() => {
    if (!isStationsHovered) window.nextStationSlide();
  }, STATION_AUTOPLAY_INTERVAL);
  animateStationsProgressBar();
}

function stopStationsAutoPlay() {
  if (stationsAutoPlayTimer) clearInterval(stationsAutoPlayTimer);
  if (stationsProgressTimer) cancelAnimationFrame(stationsProgressTimer);
  stationsAutoPlayTimer = null;
  stationsProgressTimer = null;
}

function pauseStationsAutoPlay() {
  if (stationsProgressTimer) cancelAnimationFrame(stationsProgressTimer);
}

function resumeStationsAutoPlay() {
  if (!stationsAutoPlayTimer) startStationsAutoPlay();
  else animateStationsProgressBar();
}

function resetStationsAutoPlayProgress() {
  stationsProgressStart = performance.now();
  const bar = document.getElementById('stationsAutoplayProgress');
  if (bar) bar.style.width = '0%';
}

function animateStationsProgressBar() {
  const bar = document.getElementById('stationsAutoplayProgress');
  if (!bar) return;
  if (!stationsProgressStart) stationsProgressStart = performance.now();

  function step(timestamp) {
    if (isStationsHovered) return;
    const elapsed = timestamp - stationsProgressStart;
    bar.style.width = `${Math.min(100, (elapsed / STATION_AUTOPLAY_INTERVAL) * 100)}%`;
    if (elapsed >= STATION_AUTOPLAY_INTERVAL) stationsProgressStart = performance.now();
    stationsProgressTimer = requestAnimationFrame(step);
  }
  stationsProgressTimer = requestAnimationFrame(step);
}

function generateStationCardHtml(st) {
  const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
  const stationName = (currentLang === 'si' && st.nameSi) ? st.nameSi : (currentLang === 'ta' && st.nameTa) ? st.nameTa : st.name;
  const stationCat = (currentLang === 'si' && st.categorySi) ? st.categorySi : (currentLang === 'ta' && st.categoryTa) ? st.categoryTa : st.category;
  const stationDesc = (currentLang === 'si' && st.paragraphsSi && st.paragraphsSi[0]) ? st.paragraphsSi[0]
                    : (currentLang === 'ta' && st.paragraphsTa && st.paragraphsTa[0]) ? st.paragraphsTa[0]
                    : st.description;

  return `
    <div class="station-card" data-station-id="${st.id}" onclick="openStationPage('${st.id}')" style="cursor:pointer;">
      <div class="station-img-wrap" style="background-image: linear-gradient(180deg, rgba(0,0,0,0.1) 0%, rgba(49, 3, 18, 0.85) 100%), url('${st.img}');">
        <span class="station-type-tag">${stationCat}</span>
      </div>
      <div class="station-body">
        <h3 class="station-title">${stationName}</h3>
        <span class="station-loc"><i class="fa-solid fa-location-dot"></i> ${st.location}</span>
        <p class="station-desc-text">${stationDesc}</p>
        <div class="station-specs-grid">
          <div class="spec-cell">
            <span class="label">${currentLang === 'si' ? 'ටර්බයින / ඒකක' : currentLang === 'ta' ? 'டர்பைன்கள் / அலகுகள்' : 'Turbines / Units'}</span>
            <span class="val">${st.unitCapacity}</span>
          </div>
          <div class="spec-cell">
            <span class="label">${currentLang === 'si' ? 'ජල උස (Head)' : currentLang === 'ta' ? 'ஹைட்ராலிக் தலை' : 'Hydraulic Head'}</span>
            <span class="val">${st.head}</span>
          </div>
          <div class="spec-cell">
            <span class="label">${currentLang === 'si' ? 'වාර්ෂික ඉලක්කය' : currentLang === 'ta' ? 'வருடாந்திர இலக்கு' : 'Annual Target'}</span>
            <span class="val">${st.annualTargetGwh}</span>
          </div>
          <div class="spec-cell">
            <span class="label">${currentLang === 'si' ? 'සජීවී ජනනය' : currentLang === 'ta' ? 'நேரலை உற்பத்தி' : 'Live Output'}</span>
            <span class="val text-green">${st.currentMw} MW</span>
          </div>
        </div>
        <a class="btn station-btn" href="#station/${st.id}" onclick="event.stopPropagation(); openStationPage('${st.id}'); return false;" style="text-align:center; text-decoration:none; display:flex; justify-content:center; align-items:center; gap:8px;">
          <i class="fa-solid fa-circle-info"></i> ${t.cardBtnSpec || 'View Full Specifications'}
        </a>
      </div>
    </div>
  `;
}

function debounce(func, wait) {
  let timeout;
  return function (...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(this, args), wait);
  };
}

function renderStationsGrid(filter = 'all') {
  const container = document.getElementById('stationsGrid');
  if (!container) return;

  currentFilteredStations = STATIONS_DATA.filter(item => filter === 'all' || item.type === filter);
  const N = currentFilteredStations.length;

  if (N > 1) {
    stationCloneCount = Math.min(3, N);
    const prefix = currentFilteredStations.slice(-stationCloneCount).map(generateStationCardHtml).join('');
    const real = currentFilteredStations.map(generateStationCardHtml).join('');
    const suffix = currentFilteredStations.slice(0, stationCloneCount).map(generateStationCardHtml).join('');
    container.innerHTML = prefix + real + suffix;
  } else {
    stationCloneCount = 0;
    container.innerHTML = currentFilteredStations.map(generateStationCardHtml).join('');
  }

  currentStationSlide = 0;
  renderStationsDots();
  updateStationsCarouselPosition(false);
  resetStationsAutoPlayProgress();
}

// ==========================================
// 6. TELEMETRY TABLE & GENERATION BREAKDOWN
// ==========================================
function renderTelemetryTable() {
  const tbody = document.getElementById('unitStatusTbody');
  if (!tbody) return;

  tbody.innerHTML = STATIONS_DATA.map(st => {
    const stationName = (currentLang === 'si' && st.nameSi) ? st.nameSi : (currentLang === 'ta' && st.nameTa) ? st.nameTa : st.name;
    return `
      <tr>
        <td>
          <a href="#station/${st.id}" onclick="openStationPage('${st.id}'); return false;" style="color:var(--egl-maroon-dark); font-weight:750; text-decoration:none;">
            ${stationName}
          </a>
        </td>
        <td><strong style="color:var(--text-muted);">${st.capacity}</strong></td>
        <td>${getUnitChipHtml(st.statusUnits[0] || 'NA')}</td>
        <td>${getUnitChipHtml(st.statusUnits[1] || 'NA')}</td>
        <td>${getUnitChipHtml(st.statusUnits[2] || 'NA')}</td>
        <td>${getUnitChipHtml(st.statusUnits[3] || 'NA')}</td>
        <td><span class="dispatch-badge">${st.currentMw} MW</span></td>
      </tr>
    `;
  }).join('');
}

function getUnitChipHtml(status) {
  const runTxt = currentLang === 'si' ? 'ක්‍රියා' : currentLang === 'ta' ? 'இயக்கம்' : 'RUN';
  const stbyTxt = currentLang === 'si' ? 'සූදානම්' : currentLang === 'ta' ? 'தயார்' : 'STBY';
  const plndTxt = currentLang === 'si' ? 'නඩත්තු' : currentLang === 'ta' ? 'பராமரிப்பு' : 'PLND';
  const forcTxt = currentLang === 'si' ? 'බිඳවැටුම්' : currentLang === 'ta' ? 'நிறுத்தம்' : 'FORC';

  if (status === 'R') return `<span class="unit-chip running"><i class="fa-solid fa-bolt"></i> ${runTxt}</span>`;
  if (status === 'S') return `<span class="unit-chip standstill"><i class="fa-solid fa-pause"></i> ${stbyTxt}</span>`;
  if (status === 'PO') return `<span class="unit-chip planned"><i class="fa-solid fa-wrench"></i> ${plndTxt}</span>`;
  if (status === 'FO') return `<span class="unit-chip forced"><i class="fa-solid fa-triangle-exclamation"></i> ${forcTxt}</span>`;
  return `<span class="unit-chip na">—</span>`;
}

let currentRecordDate = '2026-12-17';

function renderGenerationBreakdownTable() {
  const tbody = document.getElementById('genBreakdownTbody');
  if (!tbody) return;

  const lblDaily = currentLang === 'si' ? 'දෛනික ජනනය (නවතම දිනය - MWh)' : currentLang === 'ta' ? 'தினசரி உற்பத்தி (கடைசி தேதி - MWh)' : 'Daily Gen. (Latest Date - MWh)';
  const lblAnnual = currentLang === 'si' ? '2026 සමුච්චිත වාර්ෂික ජනනය (MWh)' : currentLang === 'ta' ? '2026 திரட்டப்பட்ட வருடாந்திர உற்பத்தி (MWh)' : 'Cumulative Annual Gen. (2026 MWh)';
  const lblExp = currentLang === 'si' ? 'අපේක්ෂිත වාර්ෂික ජනනය (ඉලක්කය MWh)' : currentLang === 'ta' ? 'எதிர்பார்க்கப்படும் வருடாந்திர உற்பத்தி (இலக்கு MWh)' : 'Expected Annual Gen. (Target MWh)';
  const lblDate = currentLang === 'si' ? 'දත්ත වාර්තාගත දිනය' : currentLang === 'ta' ? 'தரவு பதிவு தேதி' : 'Latest Date of Data';

  let dailyTotal = 0, annualTotal = 0, expTotal = 0;

  let row1 = `<tr><td>${lblDaily}</td>`;
  let row2 = `<tr><td>${lblAnnual}</td>`;
  let row3 = `<tr><td>${lblExp}</td>`;
  let row4 = `<tr><td>${lblDate}</td>`;

  const fmtMwh = (val) => val.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 });

  STATIONS_DATA.forEach(s => {
    const dailyMwh = s.dailyGenGwh * 1000;
    const annualMwh = s.annualGenGwh * 1000;
    const expMwh = (parseFloat(s.annualTargetGwh) || 0) * 1000;

    dailyTotal += s.dailyGenGwh;
    annualTotal += s.annualGenGwh;
    expTotal += (parseFloat(s.annualTargetGwh) || 0);

    row1 += `<td>${fmtMwh(dailyMwh)}</td>`;
    row2 += `<td>${fmtMwh(annualMwh)}</td>`;
    row3 += `<td>${fmtMwh(expMwh)}</td>`;
    row4 += `<td style="font-size:0.75rem; color:#15803d; font-weight:600;">${currentRecordDate}</td>`;
  });

  row1 += `<td class="col-total">${fmtMwh(dailyTotal * 1000)}</td></tr>`;
  row2 += `<td class="col-total">${fmtMwh(annualTotal * 1000)}</td></tr>`;
  row3 += `<td class="col-total">${fmtMwh(expTotal * 1000)}</td></tr>`;
  row4 += `<td class="col-total" style="font-size:0.75rem; color:#15803d; font-weight:700;">${currentRecordDate}</td></tr>`;

  tbody.innerHTML = row1 + row2 + row3 + row4;

  const kpiDailyEl = document.getElementById('dailyHydroGen');
  if (kpiDailyEl) kpiDailyEl.textContent = dailyTotal.toFixed(2);
  const kpiAnnualEl = document.getElementById('annualTotalGen');
  if (kpiAnnualEl) kpiAnnualEl.textContent = annualTotal.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

// ==========================================
// 7. CHART.JS TELEMETRY & RESERVOIR GAUGES
// ==========================================
let hydroPieChartInst = null;
let stationBarChartInst = null;
const reservoirGauges = {};

const RESERVOIR_METRICS_CONFIG = [
  { key: 'samanalawewareservoir', canvasId: 'resChartSamanalawewa', levelId: 'smwLevelVal', pctId: 'smwPctText', barId: 'smwProgressBar', defaultLvl: 458.11, defaultPct: 94.75, defaultColor: '#8d1c3d' },
  { key: 'kukulepond', canvasId: 'resChartKukule', levelId: 'kukLevelVal', pctId: 'kukPctText', barId: 'kukProgressBar', defaultLvl: 204.82, defaultPct: 32.57, defaultColor: '#0284c7' },
  { key: 'dyraabapond', canvasId: 'resChartUma', levelId: 'umaLevelVal', pctId: 'umaPctText', barId: 'umaProgressBar', defaultLvl: 975.20, defaultPct: 97.52, defaultColor: '#10b981' },
  { key: 'senanayakesamudraya', canvasId: 'resChartInginiyagala', levelId: 'ingLevelVal', pctId: 'ingPctText', barId: 'ingProgressBar', defaultLvl: 188.71, defaultPct: 18.87, defaultColor: '#0ea5e9' },
  { key: 'udawalawareservoir', canvasId: 'resChartUdawalawa', levelId: 'udaLevelVal', pctId: 'udaPctText', barId: 'udaProgressBar', defaultLvl: 88.40, defaultPct: 100.0, defaultColor: '#16a34a' }
];

function renderOrUpdateReservoirGauge(canvasId, pct, color) {
  if (typeof Chart === 'undefined') return null;
  const canvas = document.getElementById(canvasId);
  if (!canvas) return null;

  try {
    const existing = Chart.getChart(canvas) || reservoirGauges[canvasId];
    if (existing) {
      existing.data.datasets[0].data = [pct, Math.max(0, +(100 - pct).toFixed(2))];
      existing.update();
      return existing;
    }

    const chart = new Chart(canvas, {
      type: 'doughnut',
      data: {
        datasets: [{
          data: [pct, Math.max(0, +(100 - pct).toFixed(2))],
          backgroundColor: [color, '#ede5e8'],
          borderWidth: 0,
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '74%',
        rotation: -90,
        circumference: 360,
        plugins: { legend: { display: false }, tooltip: { enabled: false } }
      }
    });
    reservoirGauges[canvasId] = chart;
    return chart;
  } catch (err) {
    return null;
  }
}

function initCharts() {
  if (typeof Chart === 'undefined') return;

  let running = 0, standby = 0, planned = 0, forced = 0;
  STATIONS_DATA.forEach(s => {
    s.statusUnits.forEach(u => {
      if (u === 'R') running++;
      else if (u === 'S') standby++;
      else if (u === 'PO') planned++;
      else if (u === 'FO') forced++;
    });
  });

  const pieCtx = document.getElementById('hydroStatusPieChart');
  if (pieCtx) {
    hydroPieChartInst = new Chart(pieCtx, {
      type: 'doughnut',
      data: {
        labels: ['Running', 'Standby', 'Planned Outage', 'Forced Outage'],
        datasets: [{
          data: [running, standby, planned, forced],
          backgroundColor: ['#8cb347', '#f5cc00', '#475569', '#d93838'],
          borderWidth: 2,
          borderColor: '#ffffff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '72%',
        plugins: { legend: { display: false } }
      }
    });

    const legendContainer = document.getElementById('pieChartLegend');
    if (legendContainer) {
      legendContainer.innerHTML = `
        <div class="chart-stat-item"><span style="width:10px;height:10px;border-radius:50%;background:#8cb347;display:inline-block;"></span> ${running} Run</div>
        <div class="chart-stat-item"><span style="width:10px;height:10px;border-radius:50%;background:#f5cc00;display:inline-block;"></span> ${standby} Stby</div>
        <div class="chart-stat-item"><span style="width:10px;height:10px;border-radius:50%;background:#475569;display:inline-block;"></span> ${planned} Maint</div>
        <div class="chart-stat-item"><span style="width:10px;height:10px;border-radius:50%;background:#d93838;display:inline-block;"></span> ${forced} Out</div>
      `;
    }
  }

  const barCtx = document.getElementById('stationDispatchBarChart');
  if (barCtx) {
    stationBarChartInst = new Chart(barCtx, {
      type: 'bar',
      data: {
        labels: ['Samanalawewa', 'Kukule Ganga', 'Uma Oya', 'Inginiyagala', 'Udawalawa'],
        datasets: [{
          label: 'Dispatch (MW)',
          data: STATIONS_DATA.map(s => s.currentMw),
          backgroundColor: ['#8d1c3d', '#0284c7', '#10b981', '#0ea5e9', '#16a34a'],
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true, grid: { color: '#f1f5f9' } },
          x: { grid: { display: false } }
        }
      }
    });
  }

  RESERVOIR_METRICS_CONFIG.forEach(cfg => {
    const lvlEl = document.getElementById(cfg.levelId);
    if (lvlEl) lvlEl.textContent = `${cfg.defaultLvl.toFixed(2)} m MSL`;
    const pctEl = document.getElementById(cfg.pctId);
    if (pctEl) pctEl.textContent = `${cfg.defaultPct.toFixed(1)}%`;
    const barEl = document.getElementById(cfg.barId);
    if (barEl) barEl.style.width = `${cfg.defaultPct}%`;
    renderOrUpdateReservoirGauge(cfg.canvasId, cfg.defaultPct, cfg.defaultColor);
  });
}

// ==========================================
// 8. FILTERS, MODALS, MOBILE NAV & REFRESH
// ==========================================
function setupFilterTabs() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderStationsGrid(btn.getAttribute('data-filter'));
    });
  });
}

function setupModals() {
  const stationModal = document.getElementById('stationModal');
  const closeBtn = document.getElementById('modalCloseBtn');
  if (closeBtn) closeBtn.addEventListener('click', () => stationModal?.classList.remove('active'));
  window.addEventListener('click', (e) => {
    if (e.target === stationModal) stationModal.classList.remove('active');
  });
}

function setupMobileNav() {
  const btn = document.getElementById('mobileMenuBtn');
  const drawer = document.getElementById('mobileDrawer');
  if (!btn || !drawer) return;
  btn.addEventListener('click', () => drawer.classList.toggle('active'));
  drawer.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => drawer.classList.remove('active'));
  });
}

function updateLiveTimestamp() {
  const now = new Date();
  const timeStr = now.toLocaleTimeString() + ' SLST';
  const timeElem = document.getElementById('telemetryTime');
  if (timeElem) timeElem.innerText = timeStr;

  ['telemetryDataDate', 'genTableDataDate', 'resDataDate'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = currentRecordDate;
  });
}

function showToast(message, duration = 4000) {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<i class="fa-solid fa-circle-check text-green"></i> <span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

function applySamanalaTelemetry(data) {
  if (!data || !data.plants) return;

  if (data.recordDate) currentRecordDate = data.recordDate;
  updateLiveTimestamp();

  let totalDispatchMw = 0;
  let runningCount = 0;
  let standbyOrMaintCount = 0;
  let forcedCount = 0;

  STATIONS_DATA.forEach(st => {
    const p = data.plants[st.id];
    if (p) {
      if (typeof p.dailyGen === 'number') st.dailyGenGwh = p.dailyGen;
      if (typeof p.annualGen === 'number') st.annualGenGwh = p.annualGen;
      if (typeof p.expectedAnnualGen === 'number' && p.expectedAnnualGen > 0) {
        st.annualTargetGwh = `${p.expectedAnnualGen.toFixed(1)} GWh`;
      }
      if (Array.isArray(p.units) && p.units.length > 0) {
        st.statusUnits = p.units;
      }
    }

    const totalUnitsForPlant = st.units || st.statusUnits.length || 1;
    const runningForPlant = st.statusUnits.filter(u => u === 'R').length;
    st.currentMw = +((st.capacityNum / totalUnitsForPlant) * runningForPlant).toFixed(1);
    totalDispatchMw += st.currentMw;

    st.statusUnits.forEach(u => {
      if (u === 'R') runningCount++;
      else if (u === 'S' || u === 'PO') standbyOrMaintCount++;
      else if (u === 'FO') forcedCount++;
    });
  });

  if (data.totals) {
    if (typeof data.totals.runningUnits === 'number') runningCount = data.totals.runningUnits;
    if (typeof data.totals.maintenanceUnits === 'number') standbyOrMaintCount = data.totals.maintenanceUnits;
    if (typeof data.totals.stoppedUnits === 'number') forcedCount = data.totals.stoppedUnits;
  }

  const dispatchEl = document.getElementById('complexDispatchMw');
  if (dispatchEl) dispatchEl.textContent = `${totalDispatchMw.toFixed(1)} MW`;
  const runEl = document.getElementById('complexRunUnits');
  if (runEl) runEl.textContent = runningCount;
  const stbyEl = document.getElementById('complexStandbyUnits');
  if (stbyEl) stbyEl.textContent = standbyOrMaintCount;

  renderTelemetryTable();
  renderGenerationBreakdownTable();

  if (hydroPieChartInst) {
    hydroPieChartInst.data.datasets[0].data = [runningCount, 0, standbyOrMaintCount, forcedCount];
    hydroPieChartInst.update();

    const legendContainer = document.getElementById('pieChartLegend');
    if (legendContainer) {
      legendContainer.innerHTML = `
        <div class="chart-stat-item"><span style="width:10px;height:10px;border-radius:50%;background:#8cb347;display:inline-block;"></span> ${runningCount} Run</div>
        <div class="chart-stat-item"><span style="width:10px;height:10px;border-radius:50%;background:#f5cc00;display:inline-block;"></span> 0 Stby</div>
        <div class="chart-stat-item"><span style="width:10px;height:10px;border-radius:50%;background:#475569;display:inline-block;"></span> ${standbyOrMaintCount} Maint</div>
        <div class="chart-stat-item"><span style="width:10px;height:10px;border-radius:50%;background:#d93838;display:inline-block;"></span> ${forcedCount} Out</div>
      `;
    }
  }

  if (stationBarChartInst) {
    stationBarChartInst.data.datasets[0].data = STATIONS_DATA.map(s => s.currentMw);
    stationBarChartInst.update();
  }

  if (data.reservoirs) {
    RESERVOIR_METRICS_CONFIG.forEach(cfg => {
      const r = data.reservoirs[cfg.key] || (cfg.key === 'dyraabapond' ? data.reservoirs['puhulpolapond'] : null);
      if (r) {
        const lvlEl = document.getElementById(cfg.levelId);
        if (lvlEl && typeof r.level === 'number') lvlEl.textContent = `${r.level.toFixed(2)} m MSL`;
        const pctEl = document.getElementById(cfg.pctId);
        if (pctEl && typeof r.percentage === 'number') pctEl.textContent = `${r.percentage.toFixed(1)}%`;
        const barEl = document.getElementById(cfg.barId);
        if (barEl && typeof r.percentage === 'number') barEl.style.width = `${r.percentage}%`;
        renderOrUpdateReservoirGauge(cfg.canvasId, r.percentage, r.color || cfg.defaultColor);
      }
    });
  }
}

async function fetchLiveSamanalaTelemetry(isManual = false) {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 7000);
    const res = await fetch('api/telemetry.php', { signal: controller.signal, cache: 'no-cache' });
    clearTimeout(timeoutId);

    if (res.ok) {
      const json = await res.json();
      if (json && json.ok) {
        applySamanalaTelemetry(json);
        try { localStorage.setItem('samanala_live_telemetry', JSON.stringify(json)); } catch (e) {}
        if (isManual) {
          const msg = currentLang === 'si'
            ? `🔄 දෛනික සංඛ්‍යාලේඛන සජීවීව යාවත්කාලීන විය (${json.recordDate}).`
            : currentLang === 'ta'
              ? `🔄 தினசரி புள்ளிவிவரம் நேரலையில் புதுப்பிக்கப்பட்டது (${json.recordDate}).`
              : `🔄 Live Samanala telemetry synchronized (${json.recordDate})`;
          showToast(msg, 3500);
        }
        return;
      }
    }
  } catch (err) {
    console.log('Live telemetry fetch notice (using cached/default snapshot):', err.message);
  }

  try {
    const cached = localStorage.getItem('samanala_live_telemetry');
    if (cached) applySamanalaTelemetry(JSON.parse(cached));
  } catch (e) {}

  if (isManual) {
    updateLiveTimestamp();
    renderTelemetryTable();
    renderGenerationBreakdownTable();
    const msg = currentLang === 'si'
      ? `🔄 දෛනික සංඛ්‍යාලේඛන යාවත්කාලීන විය (${currentRecordDate}).`
      : currentLang === 'ta'
        ? `🔄 தினசரி புள்ளிவிவரம் புதுப்பிக்கப்பட்டது (${currentRecordDate}).`
        : `🔄 Daily Statistics updated for record date: ${currentRecordDate}`;
    showToast(msg, 3500);
  }
}

window.refreshGenerationData = function () {
  fetchLiveSamanalaTelemetry(true);
};
