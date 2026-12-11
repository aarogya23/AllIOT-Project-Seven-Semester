/* Krishi Drishti — shared sensor logic and live feed.
 *
 * Used by Home, Plant Monitoring and Alerts. The helper functions are plain
 * globals (they were moved here unchanged from the dashboard page, which still
 * calls them by name); the feed itself is window.KDFeed.
 *
 * Endpoints (Spring Boot, PlantosController):
 *   GET /api/latest  newest stored reading (204 when the database is empty)
 *   GET /api/stream  server-sent events, one JSON reading per message
 *   GET /api/mock    random reading, saved and broadcast ("Test Data" button)
 * The ESP32 itself sends readings with POST /api/data.
 */

function colorFor(type,val){
  if(type==='temp')   return (val<15||val>35)?'#ef4444':'#22c55e';
  if(type==='hum')    return (val<30||val>80)?'#f59e0b':'#3b82f6';
  if(type==='soil')   return val<30?'#ef4444':val<40?'#f59e0b':'#22c55e';
  if(type==='ph')     return (val<5.0||val>8.0)?'#ef4444':(val<5.5||val>7.5)?'#f59e0b':'#22c55e';
  if(type==='lux')    return val===1?'#22c55e':'#ef4444';
  if(type==='bat')    return val<30?'#ef4444':val<70?'#f59e0b':'#22c55e';
  if(type==='health') return val>=75?'#22c55e':val>=50?'#f59e0b':'#ef4444';
  return '#22c55e';
}
function luxLabel(v){
  return v===1?'Light':'Dark';
}
function fmtClock(sec){
  sec=Math.max(0,Math.floor(sec));
  var h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=sec%60;
  if(h>=100) return h+'h '+String(m).padStart(2,'0')+'m';
  return String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')+':'+String(s).padStart(2,'0');
}
function lightShareOf(d){
  if(d.lightPct!=null) return +d.lightPct;
  var t=(+d.lightSec||0)+(+d.darkSec||0);
  return t>0?Math.round(d.lightSec*100/t):null;
}

/** A raw reading from the API plus the status labels the pages show. */
function toReading(d){
  return {
    temp:d.temp||0,humidity:d.humidity||0,soil:d.soil||0,ph:d.ph||0,lux:d.lux!==undefined?d.lux:0,
    batPct:d.batPct||0,batV:d.batV||0,health:d.health||0,
    tempStatus:d.temp<15||d.temp>35?'Alert':'Normal',
    soilStatus:d.soil<30?'Dry':d.soil<40?'Moist':'Wet',
    phStatus:d.ph<5.0||d.ph>8.0?'Critical':d.ph<5.5||d.ph>7.5?'Warning':'Neutral',
    batStatus:d.batPct<30?'Low':d.batPct<70?'Medium':'Good',
    lightStatus:(d.lux!==undefined?d.lux:0)===1?'Light':'Dark',
    lightSec:d.lightSec,darkSec:d.darkSec,lightPct:d.lightPct,uptimeSec:d.uptimeSec,
    ts:d.ts
  };
}

/** The single headline alert for a reading. key is a translation key (waterMsg, phMsg, batMsg, healthyMsg). */
function currentAlert(d){
  if(d.soil<30)               return {level:'red',   key:'waterMsg'};
  if(d.ph<5.0||d.ph>8.5)      return {level:'amber', key:'phMsg'};
  if(d.batPct<20)             return {level:'amber', key:'batMsg'};
  return {level:'green', key:'healthyMsg'};
}

function getRecommendations(d, lang) {
  const isEn = lang === 'en';
  let recs = [];

  // Soil Moisture
  if (d.soil < 30) {
    recs.push({
      sensor: isEn ? "Soil Moisture" : "माटोको ओस",
      val: d.soil + "%",
      status: isEn ? "Low" : "कम",
      color: "#ef4444",
      action: isEn ? "Water the plant immediately. Soil is too dry." : "बोटबिरुवामा तुरुन्तै पानी हाल्नुहोस्। माटो धेरै सुक्खा छ।"
    });
  } else if (d.soil >= 30 && d.soil <= 60) {
    recs.push({
      sensor: isEn ? "Soil Moisture" : "माटोको ओस",
      val: d.soil + "%",
      status: isEn ? "Optimal" : "राम्रो",
      color: "#22c55e",
      action: isEn ? "Soil moisture is ideal. No watering needed." : "माटोको ओस उपयुक्त छ। पानी हाल्न आवश्यक छैन।"
    });
  } else {
    recs.push({
      sensor: isEn ? "Soil Moisture" : "माटोको ओस",
      val: d.soil + "%",
      status: isEn ? "High" : "धेरै",
      color: "#f59e0b",
      action: isEn ? "Soil is too wet. Avoid watering to prevent root rot." : "माटो धेरै चिसो छ। जरा कुहिनबाट जोगाउन पानी नहाल्नुहोस्।"
    });
  }

  // Temperature
  if (d.temp < 15) {
    recs.push({
      sensor: isEn ? "Temperature" : "तापक्रम",
      val: d.temp + "°C",
      status: isEn ? "Cold" : "चिसो",
      color: "#ef4444",
      action: isEn ? "Temperature is too low. Move plant to a warmer environment." : "तापक्रम धेरै कम छ। बोटलाई न्यानो वातावरणमा सार्नुहोस्।"
    });
  } else if (d.temp >= 15 && d.temp <= 35) {
    recs.push({
      sensor: isEn ? "Temperature" : "तापक्रम",
      val: d.temp + "°C",
      status: isEn ? "Optimal" : "राम्रो",
      color: "#22c55e",
      action: isEn ? "Temperature is in the optimal range (15-35°C)." : "तापक्रम उपयुक्त दायरामा छ (१५-३५°C)।"
    });
  } else {
    recs.push({
      sensor: isEn ? "Temperature" : "तापक्रम",
      val: d.temp + "°C",
      status: isEn ? "Hot" : "तातो",
      color: "#ef4444",
      action: isEn ? "Temperature is too high. Provide shade and ensure proper ventilation." : "तापक्रम धेरै उच्च छ। छहारी दिनुहोस् र हावा आवतजावत मिलाउनुहोस्।"
    });
  }

  // pH
  if (d.ph < 5.5) {
    recs.push({
      sensor: isEn ? "Soil pH" : "माटोको pH",
      val: parseFloat(d.ph).toFixed(2),
      status: isEn ? "Acidic" : "अम्लीय",
      color: "#ef4444",
      action: isEn ? "Soil is acidic. Apply agricultural lime (calcium carbonate) to increase pH." : "माटो अम्लीय छ। pH बढाउन कृषि चुन (क्याल्सियम कार्बोनेट) प्रयोग गर्नुहोस्।"
    });
  } else if (d.ph >= 5.5 && d.ph <= 7.5) {
    recs.push({
      sensor: isEn ? "Soil pH" : "माटोको pH",
      val: parseFloat(d.ph).toFixed(2),
      status: isEn ? "Optimal" : "राम्रो",
      color: "#22c55e",
      action: isEn ? "pH is optimal (5.5-7.5) for most crop varieties." : "pH स्तर अधिकांश बालीका लागि उपयुक्त छ (५.५-७.५)।"
    });
  } else {
    recs.push({
      sensor: isEn ? "Soil pH" : "माटोको pH",
      val: parseFloat(d.ph).toFixed(2),
      status: isEn ? "Alkaline" : "क्षारीय",
      color: "#ef4444",
      action: isEn ? "Soil is alkaline. Add organic compost or elemental sulfur to lower pH." : "माटो क्षारीय छ। pH घटाउन प्राङ्गारिक मल वा सल्फर थप्नुहोस्।"
    });
  }

  // Humidity
  if (d.humidity < 40) {
    recs.push({
      sensor: isEn ? "Humidity" : "आर्द्रता",
      val: d.humidity + "%",
      status: isEn ? "Low" : "कम",
      color: "#f59e0b",
      action: isEn ? "Air is dry. Mist plant leaves occasionally or use a humidifier." : "हावा सुक्खा छ। पातहरूमा पानीको फोहोरा दिनुहोस् वा ह्युमिडिफायर प्रयोग गर्नुहोस्।"
    });
  } else if (d.humidity >= 40 && d.humidity <= 70) {
    recs.push({
      sensor: isEn ? "Humidity" : "आर्द्रता",
      val: d.humidity + "%",
      status: isEn ? "Optimal" : "राम्रो",
      color: "#22c55e",
      action: isEn ? "Humidity is ideal (40-70%)." : "आर्द्रता उपयुक्त छ (४०-७०%)।"
    });
  } else {
    recs.push({
      sensor: isEn ? "Humidity" : "आर्द्रता",
      val: d.humidity + "%",
      status: isEn ? "High" : "बढी",
      color: "#f59e0b",
      action: isEn ? "Humidity is high. Ensure good spacing and air flow to prevent fungus." : "आर्द्रता धेरै छ। ढुसी लाग्न नदिन बिरुवाहरूबीच पर्याप्त दूरी र हावाको बहाव मिलाउनुहोस्।"
    });
  }

  // Light
  var recShare = lightShareOf(d);
  var shareNote = recShare != null && d.uptimeSec
    ? (isEn ? " Light " + recShare + "% of the last " + fmtClock(d.uptimeSec) + "."
            : " पछिल्लो " + fmtClock(d.uptimeSec) + " मा " + recShare + "% समय उज्यालो।")
    : "";
  if (d.lux === 0) {
    recs.push({
      sensor: isEn ? "Light" : "प्रकाश",
      val: isEn ? "Dark" : "अध्यारो",
      status: isEn ? "Low Light" : "कम प्रकाश",
      color: "#ef4444",
      action: isEn ? "Too dark. Ensure the plant gets direct/indirect sunlight, or use grow lights." + shareNote : "धेरै अध्यारो भयो। बिरुवालाई पर्याप्त सूर्यको प्रकाशमा राख्नुहोस् वा ग्रो लाइट प्रयोग गर्नुहोस्।" + shareNote
    });
  } else {
    recs.push({
      sensor: isEn ? "Light" : "प्रकाश",
      val: isEn ? "Light" : "उज्यालो",
      status: isEn ? "Adequate" : "पर्याप्त",
      color: "#22c55e",
      action: isEn ? "Light conditions are sufficient for photosynthesis." + shareNote : "प्रकाशको अवस्था प्रकाश संश्लेषणका लागि पर्याप्त छ।" + shareNote
    });
  }

  // Battery
  if (d.batPct < 20) {
    recs.push({
      sensor: isEn ? "Battery" : "ब्याट्री",
      val: d.batPct + "%",
      status: isEn ? "Critical" : "कमजोर",
      color: "#ef4444",
      action: isEn ? "Battery is critically low. Plug in charger immediately to keep device running." : "ब्याट्री एकदम कम छ। उपकरण बन्द हुन नदिन तुरुन्तै चार्जमा राख्नुहोस्।"
    });
  }

  return recs;
}

/**
 * Live feed: loads /api/latest once, then follows /api/stream, reopening it 3 s
 * after an error. After 3 failures in a row the status becomes 'reconnecting'
 * until data flows again.
 *
 *   KDFeed.start({ onReading(reading, raw), onStatus('online' | 'reconnecting') })
 *   KDFeed.mock()   // ask the backend for a random reading (Test Data button)
 */
var KDFeed = (function () {
  var opts = { onReading: function () {}, onStatus: function () {} };
  var fails = 0;

  function ok(raw) {
    fails = 0;
    opts.onStatus('online');
    if (raw && typeof raw === 'object') opts.onReading(toReading(raw), raw);
  }
  function fail(err) {
    console.error('Feed error:', err);
    fails++;
    if (fails >= 3) opts.onStatus('reconnecting');
  }
  function getJson(path) {
    return fetch(path).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      if (r.status === 204) return null; // empty database
      return r.json();
    });
  }
  function stream() {
    var es = new EventSource('/api/stream');
    es.onmessage = function (e) {
      var d;
      try { d = JSON.parse(e.data); } catch (ex) { console.error('Parse error:', ex); return; }
      ok(d);
    };
    es.onerror = function (e) {
      fail(e);
      es.close();
      setTimeout(stream, 3000);
    };
  }

  return {
    start: function (o) {
      opts.onReading = o.onReading || opts.onReading;
      opts.onStatus = o.onStatus || opts.onStatus;
      getJson('/api/latest').then(ok, fail);
      stream();
    },
    mock: function () {
      return getJson('/api/mock').then(ok, function (err) { console.error('Mock data error:', err); });
    }
  };
})();
