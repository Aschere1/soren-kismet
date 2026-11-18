(function (root, factory) {
  var NineStar = root && root.SorenNineStarKi;
  if (typeof module !== 'undefined' && module.exports && !NineStar) {
    try { NineStar = require('./nineStarKiEngine.js'); } catch (e) {}
  }
  var api = factory(NineStar, root);
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.SorenCityCompare = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (NineStarArg, rootScope) {
  'use strict';

  function resolveNineStar() {
    if (NineStarArg) return NineStarArg;
    if (rootScope && rootScope.SorenNineStarKi) return rootScope.SorenNineStarKi;
    if (typeof SorenNineStarKi !== 'undefined') return SorenNineStarKi;
    throw new Error('nineStarKiEngine.js must be loaded before cityCompareEngine.js');
  }

  var DEG2RAD = Math.PI / 180;
  var RAD2DEG = 180 / Math.PI;
  var EARTH_RADIUS_KM = 6371;

  function haversineDistanceKm(lat1, lng1, lat2, lng2) {
    var dLat = (lat2 - lat1) * DEG2RAD;
    var dLng = (lng2 - lng1) * DEG2RAD;
    var a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * DEG2RAD) * Math.cos(lat2 * DEG2RAD) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    var c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return EARTH_RADIUS_KM * c;
  }

  function initialBearingDeg(lat1, lng1, lat2, lng2) {
    var phi1 = lat1 * DEG2RAD;
    var phi2 = lat2 * DEG2RAD;
    var dLambda = (lng2 - lng1) * DEG2RAD;
    var y = Math.sin(dLambda) * Math.cos(phi2);
    var x = Math.cos(phi1) * Math.sin(phi2) - Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLambda);
    var theta = Math.atan2(y, x) * RAD2DEG;
    return (theta + 360) % 360;
  }

  function bearingToDirection(bearingDeg, distanceKm) {
    if (distanceKm < 35) return 'Center';
    var dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    var idx = Math.round(bearingDeg / 45) % 8;
    return dirs[idx];
  }

  // Spherical linear interpolation (Slerp) along the shortest great-circle path,
  // automatically splitting across the +/-180 deg Pacific antimeridian.
  function computeGreatCirclePoints(lat1, lng1, lat2, lng2, steps) {
    steps = Math.max(8, Number(steps) || 28);
    var p1Lat = lat1 * DEG2RAD;
    var p1Lng = lng1 * DEG2RAD;
    var p2Lat = lat2 * DEG2RAD;
    var p2Lng = lng2 * DEG2RAD;

    var x1 = Math.cos(p1Lat) * Math.cos(p1Lng);
    var y1 = Math.cos(p1Lat) * Math.sin(p1Lng);
    var z1 = Math.sin(p1Lat);

    var x2 = Math.cos(p2Lat) * Math.cos(p2Lng);
    var y2 = Math.cos(p2Lat) * Math.sin(p2Lng);
    var z2 = Math.sin(p2Lat);

    var dot = Math.max(-1, Math.min(1, x1 * x2 + y1 * y2 + z1 * z2));
    var omega = Math.acos(dot);

    var rawPoints = [];
    for (var i = 0; i <= steps; i++) {
      var t = i / steps;
      var x, y, z;
      if (omega < 1e-6) {
        x = x1; y = y1; z = z1;
      } else {
        var sinOmega = Math.sin(omega);
        var k1 = Math.sin((1 - t) * omega) / sinOmega;
        var k2 = Math.sin(t * omega) / sinOmega;
        x = k1 * x1 + k2 * x2;
        y = k1 * y1 + k2 * y2;
        z = k1 * z1 + k2 * z2;
      }
      var len = Math.sqrt(x * x + y * y + z * z) || 1;
      x /= len; y /= len; z /= len;
      var lat = Math.atan2(z, Math.sqrt(x * x + y * y)) * RAD2DEG;
      var lng = Math.atan2(y, x) * RAD2DEG;
      rawPoints.push({ lat: lat, lng: lng });
    }

    var segments = [[]];
    var crossesDateline = false;

    for (var j = 0; j < rawPoints.length; j++) {
      var pt = rawPoints[j];
      var currentSeg = segments[segments.length - 1];
      if (currentSeg.length === 0) {
        currentSeg.push(pt);
        continue;
      }
      var prev = currentSeg[currentSeg.length - 1];
      var dLng = pt.lng - prev.lng;
      if (Math.abs(dLng) > 180) {
        crossesDateline = true;
        // Interpolate crossing latitude at +/-180 deg
        var edgeLngPrev = dLng > 0 ? -180 : 180;
        var edgeLngNext = -edgeLngPrev;
        var adjNextLng = pt.lng + (dLng > 0 ? -360 : 360);
        var denom = adjNextLng - prev.lng;
        var frac = Math.abs(denom) > 1e-9 ? (edgeLngPrev - prev.lng) / denom : 0.5;
        frac = Math.max(0, Math.min(1, frac));
        var crossLat = prev.lat + frac * (pt.lat - prev.lat);

        currentSeg.push({ lat: crossLat, lng: edgeLngPrev });
        var nextSeg = [{ lat: crossLat, lng: edgeLngNext }, pt];
        segments.push(nextSeg);
      } else {
        currentSeg.push(pt);
      }
    }

    return {
      segments: segments,
      crossesDateline: crossesDateline,
      totalSteps: steps
    };
  }

  function scoreSajuCityFit(chart, city) {
    var fav = chart.dayMasterBalance.favorableElements || [];
    var unfav = chart.dayMasterBalance.unfavorableElements || [];
    var cityEls = city.elements || {};

    var favScore = 0;
    fav.forEach(function (el, idx) {
      var weight = idx === 0 ? 1.5 : 1.1;
      favScore += (cityEls[el] || 15) * weight;
    });

    var unfavPenalty = 0;
    unfav.forEach(function (el) {
      unfavPenalty += (cityEls[el] || 15) * 0.7;
    });

    var normalized = Math.round(Math.max(25, Math.min(96, 48 + (favScore - unfavPenalty) * 0.55)));
    var topFav = fav[0] || 'Water';
    return {
      score: normalized,
      topFavorableElement: topFav,
      cityFavorableValue: cityEls[topFav] || 0,
      rationale: city.shortName + ' carries ' + (cityEls[topFav] || 0) + '% ' + topFav + ' character against your ' + chart.dayMasterBalance.strength + ' ' + chart.dayMasterBalance.dayElement + ' Day Master.'
    };
  }

  function scoreNineStarBearing(board, direction, distanceKm) {
    if (direction === 'Center') {
      return {
        score: 74,
        direction: 'Center',
        starName: 'Local Baseline (< 35 km)',
        warnings: [],
        rationale: 'Under 35 km from origin: operates as your local baseline rather than a major directional shift.'
      };
    }
    var sector = board.sectors[direction];
    var score = 74;
    if (sector.favorable) score += 14;
    if (sector.warnings.length > 0) {
      score -= 22 * sector.warnings.length;
    }
    score = Math.max(22, Math.min(95, score));
    return {
      score: score,
      direction: direction,
      starNumber: sector.starNumber,
      starName: sector.star.name,
      warnings: sector.warnings.slice(),
      favorable: sector.favorable,
      rationale: sector.warnings.length
        ? direction + ' (' + sector.star.hanzi + ') intersects ' + sector.warnings.join(', ') + ' in ' + board.targetYear + '.'
        : direction + ' (' + sector.star.hanzi + ' ' + sector.star.element + ') travels clear of major annual afflictions in ' + board.targetYear + '.'
    };
  }

  function evaluateSingleCity(chart, board, originCity, targetCity) {
    var distKm = Math.round(haversineDistanceKm(originCity.lat, originCity.lng, targetCity.lat, targetCity.lng));
    var bearing = Math.round(initialBearingDeg(originCity.lat, originCity.lng, targetCity.lat, targetCity.lng) * 10) / 10;
    var direction = bearingToDirection(bearing, distKm);
    var sajuFit = scoreSajuCityFit(chart, targetCity);
    var nineStarFit = scoreNineStarBearing(board, direction, distKm);
    var composite = Math.round(sajuFit.score * 0.6 + nineStarFit.score * 0.4);
    var greatCircle = computeGreatCirclePoints(originCity.lat, originCity.lng, targetCity.lat, targetCity.lng, 28);

    return {
      city: targetCity,
      distanceKm: distKm,
      bearingDeg: bearing,
      direction: direction,
      sajuFit: sajuFit,
      nineStarFit: nineStarFit,
      compositeScore: composite,
      greatCircle: greatCircle
    };
  }

  function compareCities(opts) {
    var NineStar = resolveNineStar();
    var chart = opts.chart;
    var originCity = opts.originCity;
    var cityA = opts.cityA;
    var cityB = opts.cityB;
    var targetYear = Number(opts.targetYear || 2026);

    var honmei = opts.honmei || NineStar.calculatePrincipalStar({
      year: chart.input.year,
      month: chart.input.month,
      day: chart.input.day,
      hour: chart.input.hour || 12,
      minute: chart.input.minute || 0
    });
    var board = NineStar.getAnnualBoard(targetYear, honmei.starNumber);

    var evalA = evaluateSingleCity(chart, board, originCity, cityA);
    var evalB = evaluateSingleCity(chart, board, originCity, cityB);

    var winner = evalA.compositeScore === evalB.compositeScore
      ? 'Tie'
      : evalA.compositeScore > evalB.compositeScore ? 'City A' : 'City B';

    return {
      targetYear: targetYear,
      honmei: honmei,
      board: board,
      originCity: originCity,
      cityA: evalA,
      cityB: evalB,
      winner: winner,
      formulaExplanation: 'Composite Score = 0.60 × Saju Elemental Balance Fit + 0.40 × Nine Star Ki Directional Bearing (' + targetYear + ' Lo Shu Flight).',
      culturalDisclaimer: 'Saju 60% / Nine Star Ki 40% is our interpretive cultural weighting, to be weighed alongside your rent, job offer, and family ties.'
    };
  }

  return {
    haversineDistanceKm: haversineDistanceKm,
    initialBearingDeg: initialBearingDeg,
    bearingToDirection: bearingToDirection,
    computeGreatCirclePoints: computeGreatCirclePoints,
    compareCities: compareCities
  };
});
