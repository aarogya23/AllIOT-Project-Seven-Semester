/* Krishi Drishti — disease detection API layer.
 *
 * Talks to the Flask image-classification server (the same one the React
 * FileUploader used). The page shows only what this server returns; it never
 * makes up a result.
 *
 * Server address
 * --------------
 * Default: port 5000 on the same machine that serves this page, so it is
 * http://localhost:5000 on the laptop and http://<laptop-ip>:5000 from a phone.
 * To use another address, set it before this script loads:
 *   <script>window.KD_DISEASE_API_BASE = 'http://192.168.1.20:5000';</script>
 * The Flask server must allow CORS from the dashboard's origin (it does for
 * http://localhost:8080).
 *
 * Contract (Flask)
 * ----------------
 *   POST {base}/predict
 *   Content-Type: multipart/form-data, one field "file"
 *
 *   200 OK  { "disease": "Cabbage___Ring_Spot", "confidence": 0.977, "fileReceived": true }
 *   200 OK  { "error": "No file part", "fileReceived": false }        (errors also come back as 200)
 *
 *   "disease" is the model's class label, "<Crop>___<Disease>" (e.g. "Tomato___healthy").
 *   The model returns no description, symptoms, treatment or prevention; those
 *   fields stay empty and the page says so. If the server ever adds them
 *   (description: string, symptoms/treatment/prevention: string[]), they are shown.
 *
 * Errors: detect() rejects with DiseaseApiError, code
 *   'unavailable'  server not reachable (not running, wrong address, CORS) or no /predict route
 *   'failed'       server answered with an error (message in .detail)
 *   'bad-response' server answered 200 without a usable "disease"
 */
var KDDisease = (function () {
  'use strict';

  var BASE = (window.KD_DISEASE_API_BASE || (location.protocol + '//' + location.hostname + ':5000')).replace(/\/+$/, '');
  var ENDPOINT = BASE + '/predict';
  var MAX_BYTES = 10 * 1024 * 1024;
  var TYPES = ['image/jpeg', 'image/png', 'image/webp'];

  function DiseaseApiError(code, detail) {
    this.name = 'DiseaseApiError';
    this.code = code;
    this.detail = detail || '';
    this.message = code + (detail ? ': ' + detail : '');
  }
  DiseaseApiError.prototype = Object.create(Error.prototype);

  /** null when the file can be sent, otherwise 'type' or 'size'. */
  function validate(file) {
    if (!file || TYPES.indexOf(file.type) === -1) return 'type';
    if (file.size > MAX_BYTES) return 'size';
    return null;
  }

  function strList(v) {
    return Array.isArray(v) ? v.filter(function (x) { return typeof x === 'string' && x.trim(); }) : [];
  }

  /** "Tomato___Early_blight" -> { crop: "Tomato", name: "Early blight" } */
  function splitLabel(label) {
    var parts = label.split('___');
    var tidy = function (s) { return s.replace(/_+/g, ' ').replace(/\s+/g, ' ').trim(); };
    if (parts.length >= 2) return { crop: tidy(parts[0]), name: tidy(parts.slice(1).join(' ')) };
    return { crop: '', name: tidy(label) };
  }

  /** Turn the server's JSON into the result the page shows, or null if it has no prediction. */
  function parse(body) {
    if (!body || typeof body !== 'object') return null;
    if (typeof body.disease !== 'string' || !body.disease.trim()) return null;
    var label = body.disease.trim();
    var parts = splitLabel(label);
    var c = Number(body.confidence);
    var healthy = /healthy/i.test(parts.name);
    return {
      label: label,                                   // raw class label from the model
      crop: parts.crop,
      disease: parts.name,
      healthy: healthy,
      status: healthy ? 'healthy' : 'diseased',       // read from the label the model returned
      confidence: body.confidence != null && isFinite(c) && c >= 0 && c <= 1 ? c : null,
      description: typeof body.description === 'string' ? body.description : '',
      symptoms: strList(body.symptoms),
      treatment: strList(body.treatment),
      prevention: strList(body.prevention)
    };
  }

  /** Send the image for analysis. Resolves with the parsed result or rejects with DiseaseApiError. */
  function detect(file, signal) {
    var form = new FormData();
    form.append('file', file, file.name);
    return fetch(ENDPOINT, { method: 'POST', body: form, signal: signal })
      .catch(function (err) {
        if (err && err.name === 'AbortError') throw err;
        throw new DiseaseApiError('unavailable', String(err && err.message || err));
      })
      .then(function (r) {
        if (r.status === 404 || r.status === 405 || r.status === 501) throw new DiseaseApiError('unavailable', 'HTTP ' + r.status);
        return r.json().then(function (body) {
          if (body && typeof body.error === 'string' && body.error) throw new DiseaseApiError('failed', body.error);
          if (!r.ok) throw new DiseaseApiError('failed', 'HTTP ' + r.status);
          return body;
        }, function () {
          throw new DiseaseApiError(r.ok ? 'bad-response' : 'failed', r.ok ? 'Response is not JSON' : 'HTTP ' + r.status);
        });
      })
      .then(function (body) {
        var result = parse(body);
        if (!result) throw new DiseaseApiError('bad-response', 'No "disease" in the response');
        return result;
      });
  }

  return { BASE: BASE, ENDPOINT: ENDPOINT, MAX_BYTES: MAX_BYTES, TYPES: TYPES, validate: validate, detect: detect, parse: parse, DiseaseApiError: DiseaseApiError };
})();
