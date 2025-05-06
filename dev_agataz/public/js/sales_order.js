frappe.ui.form.on('Sales Order', {
    onload: function(frm) {
        frappe.db.get_single_value('Agataz Settings', 'remarks')
            .then(value => {
                frm.set_value('custom_remarks', value);
            });
    },
    custom_vessel: function(frm) {
        if (!frm.doc.custom_vessel) return;
        frappe.db.get_doc('Vessels', frm.doc.custom_vessel).then(doc => {
            frm.set_value('custom_vessel_name', doc.vessel_name);
            frm.set_value('custom_flag', doc.flag);
        });
    },
    after_save: function(frm) {
        if (!frm.doc.custom_reference_number) {
            frappe.call({
                method: "dev_agataz.doc_event.agataz.generate_reference_number",
                args: {
                    sales_order: frm.doc.name
                },
                callback: function(r) {
                    if (r.message) {

                        frm.set_value("custom_reference_number", r.message);
                        frm.save();  // Optional: save again to persist the number
                    }
                }
            });
        }
    }
    
})