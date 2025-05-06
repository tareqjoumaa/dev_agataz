frappe.ui.form.on('Supplier Quotation', {
    custom_vessel: function(frm) {
        if (!frm.doc.custom_vessel) return;
        frappe.db.get_doc('Vessels', frm.doc.custom_vessel).then(doc => {
            frm.set_value('custom_vessel_name', doc.vessel_name);
            frm.set_value('custom_flag', doc.flag);
        });
    },
})