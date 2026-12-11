/* Krishi Drishti — shared shell for every page.
 *
 * Renders the sidebar (into <aside id="kdSidebar">) and the mobile top bar
 * (into <div id="kdMobileNav">, if the page has one), swaps [data-kd-icon]
 * placeholders for Lucide SVG icons, and owns the language for shared text.
 *
 * Include it right after the sidebar placeholder so the sidebar exists before
 * the page's own script runs:
 *   <aside id="kdSidebar" class="kd-sidebar"></aside>
 *   <script src="assets/kd-common.js"></script>
 *
 * Everything is on window.KD; nothing else is made global.
 */
(function () {
  'use strict';

  /* Lucide icons (https://lucide.dev, ISC licence), inlined so pages work offline. */
  var ICONS = {
    'house': '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    'sprout': '<path d="M7 20h10"/><path d="M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"/><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/>',
    'scan-line': '<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M7 12h10"/>',
    'chart-line': '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="m19 9-5 5-4-4-3 3"/>',
    'bell': '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>',
    'sliders': '<line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/>',
    'cpu': '<rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2"/><path d="M15 20v2"/><path d="M2 15h2"/><path d="M2 9h2"/><path d="M20 15h2"/><path d="M20 9h2"/><path d="M9 2v2"/><path d="M9 20v2"/>',
    'menu': '<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>',
    'arrow-left': '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
    'arrow-right': '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    'thermometer': '<path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"/>',
    'droplets': '<path d="M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05z"/><path d="M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97"/>',
    'flask': '<path d="M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2"/><path d="M6.453 15h11.094"/><path d="M8.5 2h7"/>',
    'sun': '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    'battery': '<rect width="16" height="10" x="2" y="7" rx="2" ry="2"/><line x1="22" x2="22" y1="11" y2="13"/><line x1="6" x2="6" y1="11" y2="13"/><line x1="10" x2="10" y1="11" y2="13"/>',
    'upload': '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>',
    'x': '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    'refresh': '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
    'wifi': '<path d="M12 20h.01"/><path d="M2 8.82a15 15 0 0 1 20 0"/><path d="M5 12.859a10 10 0 0 1 14 0"/><path d="M8.5 16.429a5 5 0 0 1 7 0"/>',
    'alert': '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    'check': '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    'leaf': '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
    'loader': '<path d="M21 12a9 9 0 1 1-6.219-8.56"/>',
    'info': '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    'shield': '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
    'pill': '<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/>',
    'clock': '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    'server': '<rect width="20" height="8" x="2" y="2" rx="2" ry="2"/><rect width="20" height="8" x="2" y="14" rx="2" ry="2"/><line x1="6" x2="6.01" y1="6" y2="6"/><line x1="6" x2="6.01" y1="18" y2="18"/>',
    'plug': '<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"/>',
    'image': '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
    'activity': '<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>',
    'search': '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>'
  };

  function icon(name, cls) {
    var body = ICONS[name];
    if (!body) return '';
    return '<svg class="kd-icon' + (cls ? ' ' + cls : '') + '" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
  }

  /* Text for the shell and the new pages. Monitoring and Reports keep their own dictionaries. */
  var I18N = {
    en: {
      mainLabel: 'Main', settingsLabel: 'Settings',
      navHome: 'Home', navMonitoring: 'Plant Monitoring', navDisease: 'Disease Detection',
      navReports: 'Reports', navAlerts: 'Alerts', navConfig: 'Configuration', navDevice: 'Device Settings',
      backHome: 'Home', toggleNav: 'Toggle navigation', language: 'Language',
      online: 'Online', reconnect: 'Reconnecting...',

      temp: 'Temperature', humidity: 'Humidity', soil: 'Soil Moisture', ph: 'Soil pH', light: 'Light', battery: 'Battery',
      Light: 'Light', Dark: 'Dark',
      healthyMsg: 'Plant is healthy & happy',
      waterMsg: 'WATER YOUR PLANT NOW!',
      phMsg: 'Soil pH out of range — check fertiliser!',
      batMsg: 'Battery low — charge soon!',
      waiting: 'Waiting for the first sensor reading…',
      lastReading: 'Last reading',

      homeTitle: 'Welcome to Krishi Drishti',
      homeSub: 'Agricultural Vision | Smart Technology',
      overviewTitle: 'Plant Overview',
      overviewSub: 'Monitor your plant health in real time.',
      viewDetails: 'View Details',
      diseaseTitle: 'Plant Disease Detection',
      diseaseSub: 'Identify plant diseases using AI-powered image analysis.',
      diseaseCardNote: 'Upload a photo of a leaf to check it for disease.',
      startDetection: 'Start Detection',

      ddSub: 'Upload a clear photo of a single leaf for analysis.',
      uploadTitle: 'Leaf image',
      dropHint: 'Drag & drop an image here, or click to browse',
      fileTypes: 'JPEG, PNG or WebP · up to 10 MB',
      replace: 'Replace', remove: 'Remove',
      analyze: 'Analyze Leaf', analyzing: 'Analyzing image…',
      errType: 'Please choose a JPEG, PNG or WebP image.',
      errSize: 'This image is larger than 10 MB. Please choose a smaller one.',
      errUnavailable: 'Could not reach the disease detection server, so no analysis was performed.',
      errUnavailableHint: 'Make sure the detection server is running at',
      errFailed: 'The detection server could not analyse this image.',
      errBadResponse: 'The detection service sent a response this page could not read.',
      resultsTitle: 'Detection Results',
      resultsEmpty: 'Upload a leaf image and press Analyze Leaf. Results appear here.',
      lblDisease: 'Detected disease', lblConfidence: 'Confidence', lblHealth: 'Plant health',
      healthy: 'Healthy', diseased: 'Diseased', uncertain: 'Uncertain',
      lblDescription: 'Description', lblSymptoms: 'Possible symptoms',
      lblTreatment: 'Recommended treatment', lblPrevention: 'Prevention',
      noneListed: 'None listed',
      noDisease: 'No disease detected', lblCrop: 'Crop', modelLabel: 'Label returned by the model',
      modelOnlyNote: 'The detection model returns the disease name and confidence only. Description, symptoms, treatment and prevention are not available for this result.',
      tipsTitle: 'Tips for a good photo',
      tip1: 'Photograph one leaf against a plain background.',
      tip2: 'Use daylight and avoid blur and strong shadows.',
      tip3: 'Make sure any spots or damage are clearly visible.',

      alSub: 'Plant status from the latest sensor reading',
      currentStatus: 'Current status',
      recsTitle: 'Actionable Recommendations',
      recsSub: 'Based on current sensor data and crop guidelines',
      attention: 'Needs attention', allGood: 'All good',
      noHistory: 'Alert history is not stored yet, so this page shows the live state only.',
      openMonitoring: 'Open Plant Monitoring',

      cfgSub: 'How the system is set up (read-only)',
      hotspot: 'Wi-Fi hotspot', networkName: 'Network name', password: 'Password', devicePage: 'Device page',
      hotspotNameVal: 'Krishi Drishti',
      serverTitle: 'Server', apiAddress: 'API address', liveFeed: 'Live feed', ingest: 'Device upload endpoint',
      ranges: 'Optimal ranges', rangeNote: 'Used for status colours and recommendations.',
      readOnlyNote: 'These values come from the device firmware and server configuration. They can’t be changed from this page.',

      devSub: 'ESP32 status and wiring (read-only)',
      deviceStatus: 'Device status', connection: 'Connection', uptime: 'Uptime since power-on',
      batteryVoltage: 'Battery voltage', batteryLevel: 'Battery level',
      pinMap: 'Sensor pin map', sensor: 'Sensor', pin: 'Pin',
      pinSoil: 'Soil moisture', pinPh: 'Soil pH', pinBattery: 'Battery voltage', pinDht: 'DHT22 (temperature & humidity)', pinLdr: 'LDR (light)'
    },
    ne: {
      mainLabel: 'मुख्य', settingsLabel: 'सेटिङहरू',
      navHome: 'गृहपृष्ठ', navMonitoring: 'बिरुवा अनुगमन', navDisease: 'रोग पहिचान',
      navReports: 'रिपोर्टहरू', navAlerts: 'अलर्टहरू', navConfig: 'कन्फिगरेसन', navDevice: 'उपकरण सेटिङ',
      backHome: 'गृहपृष्ठ', toggleNav: 'मेनु खोल्नुहोस्', language: 'भाषा',
      online: 'अनलाइन', reconnect: 'पुनः जडान गरिँदै...',

      temp: 'तापक्रम', humidity: 'आर्द्रता', soil: 'माटोको ओस', ph: 'माटोको pH', light: 'प्रकाश', battery: 'ब्याट्री',
      Light: 'उज्यालो', Dark: 'अध्यारो',
      healthyMsg: 'बिरुवा स्वस्थ र खुसी छ',
      waterMsg: 'बिरुवामा तुरुन्तै पानी हाल्नुहोस्!',
      phMsg: 'माटोको pH दायरा बाहिर छ — मल जाँच गर्नुहोस्!',
      batMsg: 'ब्याट्री कम छ — चाँडै चार्ज गर्नुहोस्!',
      waiting: 'पहिलो सेन्सर रिडिङको प्रतीक्षा गर्दै…',
      lastReading: 'अन्तिम रिडिङ',

      homeTitle: 'कृषि दृष्टिमा स्वागत छ',
      homeSub: 'कृषि दृष्टि | स्मार्ट प्रविधि',
      overviewTitle: 'बिरुवाको अवलोकन',
      overviewSub: 'आफ्नो बिरुवाको स्वास्थ्य वास्तविक समयमा हेर्नुहोस्।',
      viewDetails: 'विस्तृत हेर्नुहोस्',
      diseaseTitle: 'बिरुवा रोग पहिचान',
      diseaseSub: 'AI-आधारित तस्बिर विश्लेषणबाट बिरुवाका रोग पहिचान गर्नुहोस्।',
      diseaseCardNote: 'रोग जाँच्न पातको फोटो अपलोड गर्नुहोस्।',
      startDetection: 'पहिचान सुरु गर्नुहोस्',

      ddSub: 'विश्लेषणका लागि एउटा पातको स्पष्ट फोटो अपलोड गर्नुहोस्।',
      uploadTitle: 'पातको तस्बिर',
      dropHint: 'तस्बिर यहाँ तान्नुहोस्, वा खोज्न क्लिक गर्नुहोस्',
      fileTypes: 'JPEG, PNG वा WebP · १० MB सम्म',
      replace: 'बदल्नुहोस्', remove: 'हटाउनुहोस्',
      analyze: 'पात विश्लेषण गर्नुहोस्', analyzing: 'तस्बिर विश्लेषण गर्दै…',
      errType: 'कृपया JPEG, PNG वा WebP तस्बिर छान्नुहोस्।',
      errSize: 'यो तस्बिर १० MB भन्दा ठूलो छ। सानो तस्बिर छान्नुहोस्।',
      errUnavailable: 'रोग पहिचान सर्भरसँग जडान हुन सकेन, त्यसैले कुनै विश्लेषण गरिएको छैन।',
      errUnavailableHint: 'पहिचान सर्भर यो ठेगानामा चलिरहेको छ कि जाँच गर्नुहोस्:',
      errFailed: 'पहिचान सर्भरले यो तस्बिर विश्लेषण गर्न सकेन।',
      errBadResponse: 'पहिचान सेवाले पठाएको जवाफ यो पृष्ठले पढ्न सकेन।',
      resultsTitle: 'पहिचान नतिजा',
      resultsEmpty: 'पातको तस्बिर अपलोड गरेर "पात विश्लेषण गर्नुहोस्" थिच्नुहोस्। नतिजा यहाँ देखिनेछ।',
      lblDisease: 'पहिचान गरिएको रोग', lblConfidence: 'विश्वसनीयता', lblHealth: 'बिरुवाको स्वास्थ्य',
      healthy: 'स्वस्थ', diseased: 'रोगी', uncertain: 'अनिश्चित',
      lblDescription: 'विवरण', lblSymptoms: 'सम्भावित लक्षणहरू',
      lblTreatment: 'सिफारिस गरिएको उपचार', lblPrevention: 'रोकथाम',
      noneListed: 'उल्लेख छैन',
      noDisease: 'कुनै रोग भेटिएन', lblCrop: 'बाली', modelLabel: 'मोडेलले दिएको लेबल',
      modelOnlyNote: 'पहिचान मोडेलले रोगको नाम र विश्वसनीयता मात्र दिन्छ। यो नतिजाका लागि विवरण, लक्षण, उपचार र रोकथाम उपलब्ध छैनन्।',
      tipsTitle: 'राम्रो फोटोका लागि सुझाव',
      tip1: 'सादा पृष्ठभूमिमा एउटा पातको फोटो खिच्नुहोस्।',
      tip2: 'दिनको उज्यालो प्रयोग गर्नुहोस्; धमिलो र गाढा छाया नहोस्।',
      tip3: 'दाग वा क्षति स्पष्ट देखिने बनाउनुहोस्।',

      alSub: 'पछिल्लो सेन्सर रिडिङबाट बिरुवाको अवस्था',
      currentStatus: 'हालको अवस्था',
      recsTitle: 'उपयुक्त सुझावहरू',
      recsSub: 'सेन्सर डाटा र कृषि दिशानिर्देशमा आधारित',
      attention: 'ध्यान दिनुपर्ने', allGood: 'सबै ठिक',
      noHistory: 'अलर्ट इतिहास अझै सुरक्षित हुँदैन, त्यसैले यो पृष्ठले हालको अवस्था मात्र देखाउँछ।',
      openMonitoring: 'बिरुवा अनुगमन खोल्नुहोस्',

      cfgSub: 'प्रणाली कसरी मिलाइएको छ (हेर्न मात्र)',
      hotspot: 'वाइफाइ हटस्पट', networkName: 'नेटवर्क नाम', password: 'पासवर्ड', devicePage: 'उपकरण पृष्ठ',
      hotspotNameVal: 'कृषि दृष्टि',
      serverTitle: 'सर्भर', apiAddress: 'API ठेगाना', liveFeed: 'लाइभ फिड', ingest: 'उपकरणले डाटा पठाउने ठेगाना',
      ranges: 'इष्टतम दायरा', rangeNote: 'स्थितिका रङ र सुझावहरूमा प्रयोग हुन्छ।',
      readOnlyNote: 'यी मानहरू उपकरण फर्मवेयर र सर्भर कन्फिगरेसनबाट आउँछन्। यहाँबाट परिवर्तन गर्न मिल्दैन।',

      devSub: 'ESP32 अवस्था र तार जडान (हेर्न मात्र)',
      deviceStatus: 'उपकरणको अवस्था', connection: 'जडान', uptime: 'सुरु भएदेखिको समय',
      batteryVoltage: 'ब्याट्री भोल्टेज', batteryLevel: 'ब्याट्री स्तर',
      pinMap: 'सेन्सर पिन नक्सा', sensor: 'सेन्सर', pin: 'पिन',
      pinSoil: 'माटोको ओस', pinPh: 'माटोको pH', pinBattery: 'ब्याट्री भोल्टेज', pinDht: 'DHT22 (तापक्रम र आर्द्रता)', pinLdr: 'LDR (प्रकाश)'
    }
  };

  var NAV = [
    { section: 'mainLabel', items: [
      { href: 'index.html', key: 'navHome', icon: 'house' },
      { href: 'monitoring.html', key: 'navMonitoring', icon: 'sprout' },
      { href: 'disease-detection.html', key: 'navDisease', icon: 'scan-line' },
      { href: 'reports.html', key: 'navReports', icon: 'chart-line' },
      { href: 'alerts.html', key: 'navAlerts', icon: 'bell' }
    ] },
    { section: 'settingsLabel', items: [
      { href: 'configuration.html', key: 'navConfig', icon: 'sliders' },
      { href: 'device-settings.html', key: 'navDevice', icon: 'cpu' }
    ] }
  ];

  function lang() {
    var l = localStorage.getItem('lang');
    return l === 'ne' ? 'ne' : 'en';
  }
  function t(key) {
    var d = I18N[lang()];
    return d[key] != null ? d[key] : (I18N.en[key] != null ? I18N.en[key] : key);
  }

  function currentPage() {
    var p = location.pathname.split('/').pop();
    return p === '' ? 'index.html' : p;
  }
  function currentItem() {
    var page = currentPage();
    for (var i = 0; i < NAV.length; i++) {
      for (var j = 0; j < NAV[i].items.length; j++) {
        if (NAV[i].items[j].href === page) return NAV[i].items[j];
      }
    }
    return null;
  }

  var conn = 'online';

  function renderSidebar() {
    var el = document.getElementById('kdSidebar');
    if (!el) return;
    var page = currentPage();
    var html = '<div class="kd-logo"><a href="index.html"><img src="logo-transparent.png" alt="Krishi Drishti logo"></a></div>';
    NAV.forEach(function (sec) {
      html += '<nav class="kd-nav-section"><div class="kd-nav-label" data-kd-t="' + sec.section + '"></div>';
      sec.items.forEach(function (it) {
        var active = it.href === page;
        html += '<a class="kd-nav-item' + (active ? ' active' : '') + '" href="' + it.href + '"' +
          (active ? ' aria-current="page"' : '') + '>' + icon(it.icon) + '<span data-kd-t="' + it.key + '"></span></a>';
      });
      html += '</nav>';
    });
    // #connStatus is kept for pages that already update it by id
    html += '<div class="kd-sidebar-footer"><div class="kd-device-chip"><div class="kd-device-dot" id="kdDeviceDot"></div>' +
      '<div><div class="kd-device-name">ESP32-AGRO</div><div class="kd-device-status" id="connStatus"></div></div></div></div>';
    el.innerHTML = html;
    el.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a')) closeNav();
    });
  }

  function renderMobileNav() {
    var el = document.getElementById('kdMobileNav');
    if (!el) return;
    el.className = 'kd-mobile-nav';
    el.innerHTML = '<a href="index.html"><img src="logo-transparent.png" alt="Krishi Drishti logo"></a>' +
      '<span class="kd-mobile-page" id="kdMobilePage"></span>' +
      '<button type="button" class="kd-hamburger" id="kdHamburger">' + icon('menu') + '</button>';
    document.getElementById('kdHamburger').addEventListener('click', toggleNav);
  }

  function renderConn() {
    var cs = document.getElementById('connStatus');
    var dot = document.getElementById('kdDeviceDot');
    var online = conn === 'online';
    if (cs) {
      cs.textContent = '• ' + t(online ? 'online' : 'reconnect');
      cs.style.color = online ? '#22c55e' : '#f59e0b';
    }
    if (dot) dot.classList.toggle('offline', !online);
  }

  /** Fill [data-kd-t] text and [data-kd-icon] icons inside root (default: whole page). */
  function apply(root) {
    root = root || document;
    root.querySelectorAll('[data-kd-t]').forEach(function (n) { n.textContent = t(n.getAttribute('data-kd-t')); });
    root.querySelectorAll('[data-kd-icon]').forEach(function (n) {
      if (!n.firstElementChild) n.innerHTML = icon(n.getAttribute('data-kd-icon'));
    });
    root.querySelectorAll('[data-kd-aria]').forEach(function (n) { n.setAttribute('aria-label', t(n.getAttribute('data-kd-aria'))); });
    root.querySelectorAll('select[data-kd-lang]').forEach(function (s) { s.value = lang(); });
    var hb = document.getElementById('kdHamburger');
    if (hb) hb.setAttribute('aria-label', t('toggleNav'));
    var mp = document.getElementById('kdMobilePage');
    var cur = currentItem();
    if (mp) mp.textContent = cur ? t(cur.key) : '';
    document.documentElement.lang = lang() === 'ne' ? 'ne' : 'en';
    renderConn();
  }

  var listeners = [];
  /** Change language for the new pages; re-applies shared text and notifies onLang listeners. */
  function setLang(l) {
    localStorage.setItem('lang', l === 'ne' ? 'ne' : 'en');
    refresh();
    listeners.forEach(function (fn) { fn(lang()); });
  }
  /** Re-read the stored language and re-apply shared text (pages with their own changeLanguage call this). */
  function refresh() { apply(document); }

  function toggleNav() { document.body.classList.toggle('nav-open'); }
  function closeNav() { document.body.classList.remove('nav-open'); }

  window.addEventListener('resize', function () { if (window.innerWidth > 960) closeNav(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeNav(); });

  window.KD = {
    icon: icon,
    t: t,
    lang: lang,
    setLang: setLang,
    refresh: refresh,
    apply: apply,
    onLang: function (fn) { listeners.push(fn); },
    setConn: function (state) { conn = state === 'online' ? 'online' : 'reconnecting'; renderConn(); },
    toggleNav: toggleNav,
    closeNav: closeNav,
    esc: function (s) {
      return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    }
  };

  renderSidebar();
  apply(document);
  // The mobile bar placeholder comes later in the page than this script
  document.addEventListener('DOMContentLoaded', function () {
    renderMobileNav();
    apply(document);
  });
})();
