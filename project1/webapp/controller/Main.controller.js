sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/Fragment",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/m/ColumnListItem",
    "sap/m/Text",
    "sap/m/Button",
    "sap/m/HBox"
], function (
    Controller,
    Fragment,
    Filter,
    FilterOperator,
    JSONModel,
    MessageToast,
    MessageBox,
    ColumnListItem,
    Text,
    Button,
    HBox
) {
    "use strict";

    return Controller.extend("com.nabi.project1.project1.controller.Main", {

        /* ================= SEARCH ================= */
        onSearch: function (oEvent) {

            const sQuery = oEvent.getParameter("newValue");
            const oBinding = this.byId("tableEmployee").getBinding("items");

            if (!sQuery) {
                oBinding.filter([]);
                return;
            }

            const oFilter = new Filter({
                filters: [
                    new Filter("FirstName", FilterOperator.Contains, sQuery),
                    new Filter("LastName", FilterOperator.Contains, sQuery),
                    new Filter("Title", FilterOperator.Contains, sQuery),
                    new Filter("Country", FilterOperator.Contains, sQuery)
                ],
                and: false
            });

            oBinding.filter([oFilter]);
        },

        /* ================= CREATE ================= */
        onCreate: function () {

            this._selectedItem = null;

            if (!this._oEmployeeDialog) {

                Fragment.load({
                    id: this.getView().getId(),
                    name: "com.nabi.project1.project1.fragments.time",
                    controller: this
                }).then(function (oDialog) {

                    this._oEmployeeDialog = oDialog;
                    this.getView().addDependent(oDialog);

                    this._clearDialog();
                    oDialog.open();

                }.bind(this));

            } else {
                this._clearDialog();
                this._oEmployeeDialog.open();
            }
        },

        /* ================= UPDATE ================= */
        onUpdate: function () {

            const oTable = this.byId("tableEmployee");
            const oItem = oTable.getSelectedItem();

            if (!oItem) {
                MessageToast.show("Select employee first");
                return;
            }

            const aCells = oItem.getCells();

            this._selectedItem = oItem;

            if (!this._oEmployeeDialog) {

                Fragment.load({
                    id: this.getView().getId(),
                    name: "com.nabi.project1.project1.fragments.time",
                    controller: this
                }).then(function (oDialog) {

                    this._oEmployeeDialog = oDialog;
                    this.getView().addDependent(oDialog);

                    this._fillDialogValues(
                        aCells[1].getText(),
                        aCells[2].getText(),
                        aCells[3].getText(),
                        aCells[4].getText(),
                        aCells[5].getText()
                    );

                    oDialog.open();

                }.bind(this));

            } else {
                this._fillDialogValues(
                    aCells[1].getText(),
                    aCells[2].getText(),
                    aCells[3].getText(),
                    aCells[4].getText(),
                    aCells[5].getText()
                );
                this._oEmployeeDialog.open();
            }
        },

        /* ================= ADD ================= */
        onAddEmployee: function () {

            const oTable = this.byId("tableEmployee");

            const sName = sap.ui.getCore().byId(this.getView().getId() + "--inputName").getValue();
            const sRole = sap.ui.getCore().byId(this.getView().getId() + "--inputRole").getValue();
            const sCountry = sap.ui.getCore().byId(this.getView().getId() + "--inputCountry").getValue();
            const sPhone = sap.ui.getCore().byId(this.getView().getId() + "--inputPhone").getValue();
            const sEmail = sap.ui.getCore().byId(this.getView().getId() + "--inputEmail").getValue();

            const iNextNumber = oTable.getItems().length + 1;

            const oNewRow = new ColumnListItem({

                cells: [

                    new Text({ text: iNextNumber }),
                    new Text({ text: sName }),
                    new Text({ text: sRole }),
                    new Text({ text: sCountry }),
                    new Text({ text: sPhone }),
                    new Text({ text: sEmail }),

                    // ✅ COMMENT COLUMN (FIXED)
                    new Button({
                        icon: "sap-icon://circle-task",
                        type: "Transparent",
                        visible: false,
                        press: this.onShowComment.bind(this)
                    }),

                    new HBox({
                        alignItems: "Center",
                        items: [

                            new Button({
                                icon: "sap-icon://slim-arrow-right",
                                type: "Transparent",
                                press: this.onNavigate.bind(this)
                            }),

                            new Button({
                                icon: "sap-icon://delete",
                                type: "Transparent",
                                press: this.onDelete.bind(this)
                            })

                        ]
                    })

                ]

            });

            oTable.addItem(oNewRow);
            this._oEmployeeDialog.close();

            MessageToast.show("Employee Added Successfully");
        },

        /* ================= DELETE ================= */
        onDelete: function (oEvent) {

            const oTable = this.byId("tableEmployee");
            const oItem = oEvent.getSource().getParent().getParent();

            MessageBox.confirm("Delete this employee?", {
                title: "Confirm Delete",
                actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
                onClose: function (sAction) {
                    if (sAction === MessageBox.Action.OK) {
                        oTable.removeItem(oItem);
                        MessageToast.show("Employee deleted");
                    }
                }
            });
        },

        /* ================= COMMENT ================= */
        onExcel: function () {

            const oTable = this.byId("tableEmployee");
            const oItem = oTable.getSelectedItem();

            if (!oItem) {
                MessageToast.show("You have to select employee");
                return;
            }

            this._commentItem = oItem;

            // ✅ DATE LOGIC
            const oDate = new Date();
            const sFormattedDate =
                ("0" + oDate.getDate()).slice(-2) + "/" +
                ("0" + (oDate.getMonth() + 1)).slice(-2) + "/" +
                oDate.getFullYear();

            const oModel = new JSONModel({
                currentDate: sFormattedDate
            });

            this.getView().setModel(oModel, "dateModel");

            if (!this._oCommentDialog) {

                Fragment.load({
                    id: this.getView().getId(),
                    name: "com.nabi.project1.project1.fragments.comment",
                    controller: this
                }).then(function (oDialog) {

                    this._oCommentDialog = oDialog;
                    this.getView().addDependent(oDialog);

                    oDialog.open();

                }.bind(this));

            } else {
                this._oCommentDialog.open();
            }
        },

        /* ================= SAVE COMMENT ================= */
        onSaveComment: function () {

            const sComment = sap.ui.getCore()
                .byId(this.getView().getId() + "--inputComment")
                .getValue();

            if (!sComment) {
                MessageToast.show("Please enter comment");
                return;
            }

            const oItem = this._commentItem;
            let oCommentCell = oItem.getCells()[6];

            if (!(oCommentCell instanceof sap.m.Button)) {

                oCommentCell = new Button({
                    icon: "sap-icon://circle-task",
                    type: "Transparent",
                    press: this.onShowComment.bind(this)
                });

                oItem.removeCell(6);
                oItem.insertCell(oCommentCell, 6);
            }

            oCommentCell.data("comment", sComment);
            oCommentCell.setVisible(true);
            oCommentCell.addStyleClass("commentGreen");

            MessageToast.show("Comment saved successfully");

            this._oCommentDialog.close();
        },

        /* ================= SHOW COMMENT ================= */
        onShowComment: function (oEvent) {

            const sComment = oEvent.getSource().data("comment");

            if (sComment) {
                MessageBox.information(sComment, {
                    title: "Employee Comment"
                });
            }
        },

        onCloseCommentDialog: function () {
            this._oCommentDialog.close();
        },

        /* ================= CLEAR DIALOG ================= */
        _clearDialog: function () {

            sap.ui.getCore().byId(this.getView().getId() + "--inputName").setValue("");
            sap.ui.getCore().byId(this.getView().getId() + "--inputRole").setValue("");
            sap.ui.getCore().byId(this.getView().getId() + "--inputCountry").setValue("");
            sap.ui.getCore().byId(this.getView().getId() + "--inputPhone").setValue("");
            sap.ui.getCore().byId(this.getView().getId() + "--inputEmail").setValue("");

        },
        onCloseDialog: function (oEvent) {

    // ✅ Safe way (always works)
    if (oEvent && oEvent.getSource) {
        const oDialog = oEvent.getSource().getParent();
        oDialog.close();
    } else if (this._oEmployeeDialog) {
        // fallback
        this._oEmployeeDialog.close();
    }

},

        /* ================= FILL DIALOG ================= */
        _fillDialogValues: function (name, role, country, phone, email) {

            sap.ui.getCore().byId(this.getView().getId() + "--inputName").setValue(name);
            sap.ui.getCore().byId(this.getView().getId() + "--inputRole").setValue(role);
            sap.ui.getCore().byId(this.getView().getId() + "--inputCountry").setValue(country);
            sap.ui.getCore().byId(this.getView().getId() + "--inputPhone").setValue(phone);
            sap.ui.getCore().byId(this.getView().getId() + "--inputEmail").setValue(email);

        },

        onNavigate: function () {
            MessageToast.show("Navigate clicked");
        }

    });

});