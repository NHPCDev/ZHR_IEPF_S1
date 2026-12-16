sap.ui.define(["sap/ui/core/IconPool",
    "sap/ui/core/format/NumberFormat",
    "sap/ui/core/format/DateFormat"
], function (IconPool, NumberFormat, DateFormat) {
    'use strict';

    return {
        formatAttachmentIcon: function (mime) {
            if (mime !== null || mime !== "") {
                return sap.ui.core.IconPool.getIconForMimeType(mime);
            }
        },
        formatStatusState: function (status) {
            if (status) {
                if (status === "01") {
                    return "Success";
                } else if (status === "New") {
                    return "Information";
                } else if (status === "02") {
                    return "Error";
                } else {
                    return "Warning"
                }
            }
        },
        formatAmountToINR: function (sValue) {
            if (sValue === null || sValue === undefined || sValue === "") {
                return "";
            }

            var oLocale = new sap.ui.core.Locale("en-IN");
            var oNumberFormat = NumberFormat.getFloatInstance({
                minFractionDigits: 2,
                maxFractionDigits: 2,
                groupingEnabled: true
            }, oLocale);

            return oNumberFormat.format(parseFloat(sValue)) + " INR";
        },
        formatRemovingZeros: function (sValue) {
            return sValue ? sValue.replace(/^0+/, "") || "0" : "";
        },
        formatDate: function (sDate) {
            if (sDate) {
                if (sDate.length === 8) {
                    var sYear = sDate.substring(0, 4);
                    var sMonth = sDate.substring(4, 6);
                    var sDay = sDate.substring(6, 8);
                    return sDay + "." + sMonth + "." + sYear;
                } else {
                    return sDate;
                }
            }
            return "";
        },
        formatDateNew: function (sDate) {
            if (!sDate || String(sDate).length !== 8) {
                return "";
            }
            const sYear = String(sDate).substring(0, 4);
            const sMonth = Number(String(sDate).substring(4, 6));
            const sDay = String(sDate).substring(6, 8);
            const monthNames = [
                "JAN", "FEB", "MAR", "APR", "MAY", "JUN",
                "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"
            ];
            if (sMonth < 1 || sMonth > 12) {
                return "";
            }
            const oDate = new Date(Number(sYear), sMonth - 1, Number(sDay));
            if (
                oDate.getFullYear() !== Number(sYear) ||
                oDate.getMonth() !== sMonth - 1 ||
                oDate.getDate() !== Number(sDay)
            ) {
                return "";
            }
            return `${sDay}-${monthNames[sMonth - 1]}-${sYear}`;
        },
        formatTime: function (sTime) {
            if (sTime) {
                if (sTime.length === 6) {
                    var sHours = sTime.substring(0, 2);
                    var sMinutes = sTime.substring(2, 4);
                    var sSeconds = sTime.substring(4, 6);
                    return sHours + ":" + sMinutes + ":" + sSeconds;
                } else {
                    return sTime;
                }
            }
            return "";
        },
        formatBlankValue: function (value) {
            if (!value) {
                return "-";
            } else {
                return value;
            }
        },
    }
});