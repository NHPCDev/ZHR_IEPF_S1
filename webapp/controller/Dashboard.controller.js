sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/export/Spreadsheet",
    "sap/ui/core/Fragment",
    "sap/ui/core/ValueState",
    "com/nhpc/zhriepfs1/utils/formatter",
    "com/nhpc/zhriepfs1/utils/messenger",
    "sap/ui/export/library"
], (Controller, Filter, FilterOperator, Spreadsheet, Fragment, ValueState, formatter, messenger, exportLibrary) => {
    "use strict";
    var EdmType = exportLibrary.EdmType;
    return Controller.extend("com.nhpc.zhriepfs1.controller.Dashboard", {
        formatter: formatter,
        onInit() {
            this.getOwnerComponent().getRouter().getRoute("RouteDashboard").attachPatternMatched(this._onRoutePatternMatched, this);
        },

        _onRoutePatternMatched: function (oEvent) {
            this.getView().getModel().refresh();
            this._loadInvestorTable();
        },
        onSegmentChange: function (oEvent) {
            let sSelectedKey = oEvent.getParameter("item").getKey();
            let sType = this.getModel("viewModel").getProperty("/filterData/Uploadtype");
            this.getView().getModel("viewModel").setProperty("/SegmentButton", sSelectedKey);
            this._loadInvestorTable(sType);
        },

        onCreate: function () {
            var oView = this.getView();
            var oModel = this.getView().getModel("viewModel");
            oModel.setProperty("/valueState/selectedType", ValueState.None);
            oModel.setProperty("/valueStateText/selectedType", null);
            oModel.setProperty("/selectedType", null);
            // Start of Change: 08.10.2026 : Balamurugan : Financial Year and Month-Year Fields Added
            oModel.setProperty("/valueState/finYear", ValueState.None);
            oModel.setProperty("/valueStateText/finYear", null);
            oModel.setProperty("/finYear", null);
            oModel.setProperty("/valueState/monthYear", ValueState.None);
            oModel.setProperty("/valueStateText/monthYear", null);
            oModel.setProperty("/monthYear", null);
            oModel.setProperty("/valueState/submitType", ValueState.None);
            oModel.setProperty("/valueStateText/submitType", null);
            oModel.setProperty("/submitType", null);
            oModel.setProperty("/iepfType",null);
            oModel.setProperty("/valueState/iepfType", ValueState.None);
            oModel.setProperty("/valueStateText/iepfType", null);
            // End of Change: 08.10.2026 : Balamurugan : Financial Year and Month-Year Fields Added
            if (!this.oCreateDialog) {
                this.oCreateDialog = Fragment.load({
                    id: oView.getId(),
                    name: "com.nhpc.zhriepfs1.fragment.Create",
                    controller: this
                }).then(function (oDialog) {
                    oView.addDependent(oDialog);
                    oDialog.open();
                    return oDialog;
                });
            } else {
                this.oCreateDialog.then(function (oDialog) {
                    oDialog.open();
                });
            }
        },

        onComboboxChange: function (oEvent) {
            var oSrc = oEvent.getSource(),
                sValue = oSrc.getSelectedKey();
            if (!sValue) {
                oSrc.setValue(null);
            } else {
                oSrc.setValueState(ValueState.None);
                oSrc.setValueStateText(null);
            }
        },

        onTypeSelect: function () {
            var oViewModel = this.getView().getModel("viewModel");
            var oResourceBundle = this.getResourceBundle();
            var sType = oViewModel.getProperty("/selectedType");
            // Start of Change: 08.10.2026 : Balamurugan : Financial Year and Month-Year Fields Added
            let sFinYear = oViewModel.getProperty("/finYear");
            let sSubmitType = oViewModel.getProperty("/submitType");
            let sMonthYear = oViewModel.getProperty("/monthYear");
            let sIEPFType = oViewModel.getProperty("/iepfType");
            let isDividend = oViewModel.getProperty("/selectedType") === "D";
            let isShares = oViewModel.getProperty("/selectedType") === "S";
            // End of Change: 08.10.2026 : Balamurugan : Financial Year and Month-Year Fields Added
            if (!sType) {
                messenger.error(oResourceBundle.getText("selectTypeErrorMsg"));
                oViewModel.setProperty("/valueState/selectedType", ValueState.Error);
                oViewModel.setProperty("/valueStateText/selectedType", oResourceBundle.getText("selectTypeErrorMsg"));
                return;
            }
            if (!sIEPFType) {
                // messenger.error(oResourceBundle.getText("selectIEPFTypeErrorMsg"));
                oViewModel.setProperty("/valueState/iepfType", ValueState.Error);
                oViewModel.setProperty("/valueStateText/iepfType", oResourceBundle.getText("selectIEPFTypeErrorMsg"));
            }
            // Start of Change: 08.10.2026 : Balamurugan : Financial Year and Month-Year Fields Added
            if (isDividend && (!sFinYear || !sSubmitType)) {
                if (!sFinYear) {
                    oViewModel.setProperty("/valueState/finYear", ValueState.Error);
                    oViewModel.setProperty("/valueStateText/finYear", oResourceBundle.getText("selectFinYearErrorMsg"));
                }
                if (!sSubmitType) {
                    oViewModel.setProperty("/valueState/submitType", ValueState.Error);
                    oViewModel.setProperty("/valueStateText/submitType", oResourceBundle.getText("selectSubmitTypeErrorMsg"));
                }
                messenger.error(oResourceBundle.getText("filAllFieldsErrorMsg"));
                return;
            }
            if (!sFinYear && isShares) {
                messenger.error(oResourceBundle.getText("selectFinYearErrorMsg"));
                oViewModel.setProperty("/valueState/finYear", ValueState.Error);
                oViewModel.setProperty("/valueStateText/finYear", oResourceBundle.getText("selectFinYearErrorMsg"));
                return;
            }
            // End of Change: 08.10.2026 : Balamurugan : Financial Year and Month-Year Fields Added
            oViewModel.setProperty("/valueState/selectedType", ValueState.None);
            oViewModel.setProperty("/valueStateText/selectedType", null);
            oViewModel.setProperty("/valueState/iepfType", ValueState.None);
            oViewModel.setProperty("/valueStateText/iepfType", null);
            oViewModel.setProperty("/requestDetails/Status", "New");
            oViewModel.setProperty("/requestDetails/StatusText", "New");
            this.oCreateDialog.then(function (oDialog) {
                oDialog.close();
            });
            this.getOwnerComponent().getRouter().navTo("RouteDetail", {
                TransactionId: ""
            });
        },

        onCloseDialog: function () {
            this.oCreateDialog.then(function (oDialog) {
                oDialog.close();
            });
        },

        onListItemPress: function (oEvent) {
            this.getOwnerComponent().getRouter().navTo("RouteDetail", {
                TransactionId: oEvent.getSource().getBindingContext().getObject("TransId")
            });
        },

        onTypeDashboardChange: async function (oEvent) {
            await this.onComboboxChange(oEvent);
            let sType = oEvent.getSource().getSelectedKey();
            const sSegment = this.getModel("viewModel").getProperty("/SegmentButton");
            if(sSegment === "D"){
                return;
            }
            if (sType) {
                this._loadInvestorTable(sType);
            }
        },


        _loadInvestorTable: async function (sType) {
            const oContainer = this.byId("investorTableContainer");
            const sSegment = this.getModel("viewModel").getProperty("/SegmentButton");
            if (sSegment === "D") {
                if (!this._oDashboardTable) {
                    this._oDashboardTable = await this.loadFragment({
                        name: "com.nhpc.zhriepfs1.fragment.DashboardTable"
                    });

                    oContainer.addItem(this._oDashboardTable);
                }
                this._oDashboardTable.setVisible(true);
                this._oSharesTable?.setVisible(false);
                this._oDividendTable?.setVisible(false);
                return;
            }
            if (sType === "S") {
                if (!this._oSharesTable) {
                    this._oSharesTable = await this.loadFragment({
                        name: "com.nhpc.zhriepfs1.fragment.SharesInvestorTable"
                    });
                    oContainer.addItem(this._oSharesTable);
                }
                this._oSharesTable.setVisible(true);
                this._oDashboardTable?.setVisible(false);
                this._oDividendTable?.setVisible(false);
            }
            else if (sType === "D") {
                if (!this._oDividendTable) {
                    this._oDividendTable = await this.loadFragment({
                        name: "com.nhpc.zhriepfs1.fragment.DividendInvestorTable"
                    });
                    oContainer.addItem(this._oDividendTable);
                }
                this._oDividendTable.setVisible(true);
                this._oDashboardTable?.setVisible(false);
                this._oSharesTable?.setVisible(false);
            }
        },

        onDashboardTableUpdateFinish: function (oEvent) {
            var oResourceBundle = this.getResourceBundle(),
                iCount = oEvent.getParameter("total");
            var sTitle = oResourceBundle.getText("eipfRequestTableTitle") + " (" + iCount + ")";
            this.byId("dashBoardTitle").setText(sTitle);
        },
        onSharesTableUpdateFinish: function (oEvent) {
            var oResourceBundle = this.getResourceBundle(),
                iCount = oEvent.getParameter("total");
            var sTitle = oResourceBundle.getText("sharesDashboardTable") + " (" + iCount + ")";
            this.byId("sharesTitle").setText(sTitle);
        },
        onDividendTableUpdateFinish: function (oEvent) {
            var oResourceBundle = this.getResourceBundle(),
                iCount = oEvent.getParameter("total");
            var sTitle = oResourceBundle.getText("dividendDashboardTable") + " (" + iCount + ")";
            this.byId("dividendTitle").setText(sTitle);
        },
        getResourceBundle: function () {
            return this.getOwnerComponent()
                .getModel("i18n")
                .getResourceBundle();
        },
        onDownloadDividendTable: function () {
            var aRows = this.byId("idDividendTable1").getBinding("items"),
                oSettings, oSheet, sFileName = this.getResourceBundle().getText("dividendDashboardTable"),
                aCols = this.createColumnConfigDividend();

            oSettings = {
                workbook: {
                    columns: aCols
                },
                dataSource: aRows,
                fileType: 'Excel',
                fileName: sFileName
            };
            oSheet = new Spreadsheet(oSettings);
            //oSheet = controls.createSpreadsheet(oSettings);
            oSheet.build().then(function () { }).finally(oSheet.destroy);
        },
        onDownloadSharesTable: function () {
            var aRows = this.byId("idSharesTable1").getBinding("items"),
                oSettings, oSheet, sFileName = this.getResourceBundle().getText("sharesDashboardTable"),
                aCols = this.createColumnConfigShares();

            oSettings = {
                workbook: {
                    columns: aCols
                },
                dataSource: aRows,
                fileType: 'Excel',
                fileName: sFileName
            };
            oSheet = new Spreadsheet(oSettings);
            //oSheet = controls.createSpreadsheet(oSettings);
            oSheet.build().then(function () { }).finally(oSheet.destroy);
        },

        onDownload: function (oEvent) {
            var aRows = this.byId("idDashboardTable").getBinding("items"),
                oSettings, oSheet, sFileName = this.getResourceBundle().getText("title"),
                aCols = this.createColumnConfig();

            oSettings = {
                workbook: {
                    columns: aCols
                },
                dataSource: aRows,
                fileType: 'Excel',
                fileName: sFileName
            };
            oSheet = new Spreadsheet(oSettings);
            //oSheet = controls.createSpreadsheet(oSettings);
            oSheet.build().then(function () { }).finally(oSheet.destroy);
        },

        createColumnConfigDividend: function () {
            var aCols = [];
            aCols.push({
                label: this.getResourceBundle().getText("investorsName"),
                property: "InvfullName"
            });
            aCols.push({
                label: this.getResourceBundle().getText("dpId"),
                property: "Dpid"
            });
            aCols.push({
                label: this.getResourceBundle().getText("clientID"),
                property: "Clientid"
            });
            aCols.push({
                label: this.getResourceBundle().getText("folioNumber"),
                property: "Invfolionumber"
            });
            aCols.push({
                label: this.getResourceBundle().getText("amount"),
                property: "Invamounttransfered"
            });
            aCols.push({
                label: this.getResourceBundle().getText("investmentType"),
                property: "Investmenttype"
            });
            aCols.push({
                label: this.getResourceBundle().getText("iepfType"),
                property: "Iepftype"
            });
            return aCols;
        },
        createColumnConfigShares: function () {
            var aCols = [];
            aCols.push({
                label: this.getResourceBundle().getText("investorsName"),
                property: "InvfullName"
            });
            aCols.push({
                label: this.getResourceBundle().getText("dpId"),
                property: "Dpid"
            });
            aCols.push({
                label: this.getResourceBundle().getText("clientID"),
                property: "Clientid"
            });
            aCols.push({
                label: this.getResourceBundle().getText("folioNumber"),
                property: "Invfolionumber"
            });
            aCols.push({
                label: this.getResourceBundle().getText("amount"),
                property: "Invnominalvalueofshare"
            });
            aCols.push({
                label: this.getResourceBundle().getText("iepfType"),
                property: "Iepftype"
            });
            return aCols;
        },

        createColumnConfig: function () {
            var aCols = [];
            aCols.push({
                label: this.getResourceBundle().getText("transactionId"),
                property: "TransId"
            });
            aCols.push({
                label: this.getResourceBundle().getText("type"),
                property: "uploadtypetext"
            });
            aCols.push({
                label: this.getResourceBundle().getText("createdBy"),
                property: "Empid"
            });
            aCols.push({
                label: this.getResourceBundle().getText("createdByName"),
                property: "Empname"
            });
            aCols.push({
                label: this.getResourceBundle().getText("iepfType"),
                property: "Iepftype"
            });
            aCols.push({
                label: this.getResourceBundle().getText("createdOn"),
                property: "Uploadeddate",
                type: EdmType.Date,
                inputFormat: "yyyymmdd",
                format: "dd.mm.yyyy"
            });
            aCols.push({
                label: this.getResourceBundle().getText("status"),
                property: "Statustext"
            });
            return aCols;
        },

        onSearchBtn: function (oEvent) {
            let oTable;
            let oViewModel = this.getView().getModel("viewModel");
            let sSelectedSegment = oViewModel.getProperty("/SegmentButton");
            let sType = oViewModel.getProperty("/filterData/Uploadtype");
            if (sSelectedSegment === 'D') {
                oTable = this.byId("idDashboardTable");
            } else if (sSelectedSegment === 'F' && sType === 'D') {
                oTable = this.byId("idDividendTable1");
            } else if (sSelectedSegment === 'F' && sType === 'S') {
                oTable = this.byId("idSharesTable1");
            }
            let oFilterData = this._getTableFilters();
            oTable.getBinding("items").filter(oFilterData.aFilters);
        },

        _getTableFilters: function (oEvent) {
            var oViewModel = this.getView().getModel("viewModel"),
                oFilterData = oViewModel.getProperty("/filterData") || {},
                aSearchFilter = [];
            let sSelectedSegment = oViewModel.getProperty("/SegmentButton");

            if (sSelectedSegment === 'F') {
                if (oFilterData.InvfullName) {
                    aSearchFilter.push(
                        new Filter("InvfullName", FilterOperator.Contains, oFilterData.InvfullName)
                    );
                }
                if (oFilterData.Dpid) {
                    aSearchFilter.push(
                        new Filter("Dpid", FilterOperator.Contains, oFilterData.Dpid)
                    );
                }
                if (oFilterData.Clientid) {
                    aSearchFilter.push(
                        new Filter("Clientid", FilterOperator.Contains, oFilterData.Clientid)
                    );
                }
                if (oFilterData.Invfolionumber) {
                    aSearchFilter.push(
                        new Filter("Invfolionumber", FilterOperator.Contains, oFilterData.Invfolionumber)
                    );
                }
            }
            if (sSelectedSegment === "D") {
                if (oFilterData.TRANS_ID) {
                    aSearchFilter.push(
                        new Filter("TransId", FilterOperator.Contains, oFilterData.TRANS_ID)
                    );
                }
                if (oFilterData.Iepftype) {
                    aSearchFilter.push(
                        new Filter("Iepftype", FilterOperator.EQ, oFilterData.Iepftype)
                    );
                }
                if (oFilterData.Uploadtype) {
                    aSearchFilter.push(
                        new Filter("Uploadtype", FilterOperator.EQ, oFilterData.Uploadtype)
                    );
                }
                if (oFilterData.UPLOADED_DATE) {
                    aSearchFilter.push(
                        new Filter("Uploadeddate", FilterOperator.EQ, oFilterData.UPLOADED_DATE)
                    );
                }
                if (oFilterData.STATUS) {
                    aSearchFilter.push(
                        new Filter("Status", FilterOperator.EQ, oFilterData.STATUS)
                    );
                }
            }
            return {
                aFilters: aSearchFilter.length > 0
                    ? [new Filter({
                        filters: aSearchFilter,
                        and: true
                    })]
                    : []
            };
        },
        // Start of Change: 08.10.2026 : Balamurugan : Financial Year and Month-Year Fields Added
        onMonthYearChange: function (oEvent) {
            let oDatePicker = oEvent.getSource();
            let sValue = oDatePicker.getValue();
            let oResourceBundle = this.getResourceBundle();
            var oRegex = /^(0[1-9]|1[0-2])\.\d{4}$/;
            if (!sValue) {
                return;
            }
            if (!oRegex.test(sValue)) {
                oDatePicker.setValue("");
                oDatePicker.setValueState("Error");
                oDatePicker.setValueStateText(oResourceBundle.getText("pleaseEnterMonthYearinFormat"));
                messenger.error(oResourceBundle.getText("pleaseEnterMonthYearinFormat"));
                return;
            }
            oDatePicker.setValueState("None");
            oDatePicker.setValueStateText("");
        },
        onTypeChange: async function (oEvent) {
            await this.onComboboxChange(oEvent);
            let sSelectedType = oEvent.getSource().getSelectedKey();
            let oComboBox = this.byId("idIepfTypeComboBox");
            let oBinding = oComboBox.getBinding("items");
            let aFilters = [];
            if (sSelectedType) {
                aFilters.push(
                    new Filter("FilterType", FilterOperator.EQ, sSelectedType)
                );
            }
            oBinding.filter(aFilters);
            oComboBox.setSelectedKey("");
            this.getModel("viewModel").setProperty("/iepfType", "");
        },
        onComboboxChange: function (oEvent) {
            let oViewModel = this.getModel("viewModel");
            var oSrc = oEvent.getSource(),
                sValue = oSrc.getSelectedKey();
            if (!sValue) {
                oSrc.setValue(null);
            } else {
                oSrc.setValueState(ValueState.None);
                oSrc.setValueStateText(null);
            }
        },
        onDateChange: function (oEvent) {
            let oResourceBundle = this.getResourceBundle();
            var oDatePicker = oEvent.getSource();

            if (oEvent.getParameter("valid")) {

                oDatePicker.setValueState(ValueState.None);
                oDatePicker.setValueStateText("");

            } else {

                oDatePicker.setValue("");
                messenger.error(oResourceBundle.getText("dateFormatError"));
                oDatePicker.setValueState(ValueState.Error);
                oDatePicker.setValueStateText(
                    this.getResourceBundle().getText("dateFormatError")
                );
            }

        },
        getModel: function (sName) {
            if (this.getView()) {
                var oModel = this.getView().getModel(sName);
                if (oModel) {
                    return oModel;
                }
            }
            return this.getOwnerComponent().getModel(sName);
        },
        // End of Change: 08.10.2026 : Balamurugan : Financial Year and Month-Year Fields Added
    });
});