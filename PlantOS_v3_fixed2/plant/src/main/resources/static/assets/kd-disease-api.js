/* Krishi Drishti — disease detection API layer.
 *
 * The page never makes up a result: it shows only what this endpoint returns.
 * No backend implements the endpoint yet; until one does, detect() rejects with
 * code 'unavailable' and the page says the service is not connected.
 *
 * Contract
 * --------
 *   POST /api/disease/detect
 *   Content-Type: multipart/form-data, one field "image" (JPEG, PNG or WebP, max 10 MB)
 *
 *   200 OK, application/json:
 *   {
 *     "disease":     "Early Blight",          // name of the detected disease, or e.g. "Healthy"
 *     "confidence":  0.93,                    // 0..1
 *     "status":      "diseased",              // "healthy" | "diseased" | "uncertain"
 *     "description": "Fungal disease caused by ...",
 *     "symptoms":    ["Brown spots with rings", "..."],
 *     "treatment":   ["Remove affected leaves", "..."],
 *     "prevention":  ["Rotate crops", "..."]
 *   }
 *
 *   404 / 405 / 501, or no response at all  -> service not connected ('unavailable')
 *   any other error status                   -> 'failed'
 *   a 200 body that doesn't match the shape  -> 'bad-response'
 */
var KDDisease = (function () {
  'use strict';

  var ENDPOINT = '/api/disease/detect';
  var MAX_BYTES = 10 * 1024 * 1024;
  var TYPES = ['image/jpeg', 'image/png', 'image/webp'];
  var STATUSES = ['healthy', 'diseased', 'uncertain'];

  function DiseaseApiError(code, detail) {
    this.name = 'DiseaseApiError';
    this.code = code;           // 'unavailable' | 'failed' | 'bad-response'
    this.message = detail || code;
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

  /** Check the response body against the contract and return a clean copy. */
  function parse(body) {
    if (!body || typeof body !== 'object') return null;
    if (typeof body.disease !== 'string' || !body.disease.trim()) return null;
    var c = Number(body.confidence);
    if (!isFinite(c) || c < 0 || c > 1) return null;
    if (STATUSES.indexOf(body.status) === -1) return null;
    return {
      disease: body.disease.trim(),
      confidence: c,
      status: body.status,
      description: typeof body.description === 'string' ? body.description : '',
      symptoms: strList(body.symptoms),
      treatment: strList(body.treatment),
      prevention: strList(body.prevention)
    };
  }

  /** Send the image for analysis. Resolves with the parsed result or rejects with DiseaseApiError. */
  function detect(file, signal) {
    var form = new FormData();
    form.append('image', file, file.name);
    return fetch(ENDPOINT, { method: 'POST', body: form, signal: signal })
      .catch(function (err) {
        if (err && err.name === 'AbortError') throw err;
        throw new DiseaseApiError('unavailable', String(err));
      })
      .then(function (r) {
        if (r.status === 404 || r.status === 405 || r.status === 501) throw new DiseaseApiError('unavailable', 'HTTP ' + r.status);
        if (!r.ok) throw new DiseaseApiError('failed', 'HTTP ' + r.status);
        return r.json().catch(function () { throw new DiseaseApiError('bad-response', 'Body is not JSON'); });
      })
      .then(function (body) {
        var result = parse(body);
        if (!result) throw new DiseaseApiError('bad-response', 'Body does not match the contract');
        return result;
      });
  }

  return { ENDPOINT: ENDPOINT, MAX_BYTES: MAX_BYTES, TYPES: TYPES, validate: validate, detect: detect, DiseaseApiError: DiseaseApiError };
})();
