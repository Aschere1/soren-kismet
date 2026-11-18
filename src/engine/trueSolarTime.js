(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.SorenTrueSolarTime = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function isLeapYear(y) {
    return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  }

  function getDayOfYear(year, month, day) {
    var daysInMonth = [31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    var total = 0;
    for (var m = 1; m < month; m++) {
      total += daysInMonth[m - 1] || 0;
    }
    return total + day;
  }

  // Equation of Time in minutes (astronomical approximation accurate within ~0.5 min)
  function computeEquationOfTime(dayOfYear) {
    var b = (2 * Math.PI * (dayOfYear - 81)) / 365;
    return 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
  }

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function calculateTrueSolarTime(opts) {
    var year = Number(opts.year);
    var month = Number(opts.month);
    var day = Number(opts.day);
    var hour = opts.hour === undefined || opts.hour === null || opts.hour === '' ? 12 : Number(opts.hour);
    var minute = opts.minute === undefined || opts.minute === null || opts.minute === '' ? 0 : Number(opts.minute);
    var lng = Number(opts.lng || 0);
    var tzOffsetHours = Number(opts.tzOffsetHours || 0);
    var dstOffsetHours = Number(opts.dstOffsetHours || 0);
    var unknownTime = Boolean(opts.unknownTime);
    var useTrueSolar = opts.useTrueSolar !== false;

    var doy = getDayOfYear(year, month, day);
    var eqtMin = computeEquationOfTime(doy);
    var longitudeOffsetMin = 4 * (lng - tzOffsetHours * 15);
    var dstMinutes = dstOffsetHours * 60;
    var solarCorrectionMin = useTrueSolar ? longitudeOffsetMin + eqtMin : 0;
    var totalOffsetMin = solarCorrectionMin + dstMinutes;

    var clockDate = {
      year: year,
      month: month,
      day: day,
      hour: unknownTime ? null : hour,
      minute: unknownTime ? null : minute,
      formatted:
        year + '-' + pad2(month) + '-' + pad2(day) +
        (unknownTime ? ' (Time Unknown)' : ' ' + pad2(hour) + ':' + pad2(minute))
    };

    if (unknownTime) {
      return {
        unknownTime: true,
        useTrueSolar: useTrueSolar,
        clockDate: clockDate,
        solarDate: null,
        offsetMinutes: Math.round(totalOffsetMin * 10) / 10,
        longitudeOffsetMinutes: Math.round(longitudeOffsetMin * 10) / 10,
        eqtMinutes: Math.round(eqtMin * 10) / 10,
        dstOffsetHours: dstOffsetHours,
        disclaimer: 'Birth time marked unknown; Hour Pillar is omitted until calibrated against life milestones.'
      };
    }

    var baseMs = Date.UTC(year, month - 1, day, hour, minute, 0);
    var shiftedMs = baseMs + Math.round(totalOffsetMin * 60 * 1000);
    var d = new Date(shiftedMs);

    var sYear = d.getUTCFullYear();
    var sMonth = d.getUTCMonth() + 1;
    var sDay = d.getUTCDate();
    var sHour = d.getUTCHours();
    var sMinute = d.getUTCMinutes();

    var solarDate = {
      year: sYear,
      month: sMonth,
      day: sDay,
      hour: sHour,
      minute: sMinute,
      formatted: sYear + '-' + pad2(sMonth) + '-' + pad2(sDay) + ' ' + pad2(sHour) + ':' + pad2(sMinute)
    };

    return {
      unknownTime: false,
      useTrueSolar: useTrueSolar,
      clockDate: clockDate,
      solarDate: solarDate,
      offsetMinutes: Math.round(totalOffsetMin * 10) / 10,
      longitudeOffsetMinutes: Math.round(longitudeOffsetMin * 10) / 10,
      eqtMinutes: Math.round(eqtMin * 10) / 10,
      dstOffsetHours: dstOffsetHours,
      disclaimer: null
    };
  }

  return {
    getDayOfYear: getDayOfYear,
    computeEquationOfTime: computeEquationOfTime,
    calculateTrueSolarTime: calculateTrueSolarTime
  };
});
