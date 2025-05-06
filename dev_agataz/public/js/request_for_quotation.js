frappe.ui.form.on('Request for Quotation', {
    refresh: function(frm) {
        if (!frm.doc.__islocal) {  // Only after the doc is saved or loaded
            frm.trigger('generate_rfq_summary');
        }
    },
    custom_copy_rfq_summary: function(frm) {
        navigator.clipboard.writeText(frm.doc.custom_rfq_summary || '').then(() => {
            frappe.msgprint(__('RFQ Summary copied to clipboard!'));
        });
    },
    custom_vessel: function(frm) {
        if (!frm.doc.custom_vessel) return;
        frappe.db.get_doc('Vessels', frm.doc.custom_vessel).then(doc => {
            frm.set_value('custom_vessel_name', doc.vessel_name);
            frm.set_value('custom_flag', doc.flag);
        });
    },

    generate_rfq_summary: function(frm) {
        let summary = `Hello,
I need a quotation for the below:
\tIMO: ${frm.doc.custom_vessel || ''}
\tVessel: ${frm.doc.custom_vessel_name || ''}
\tFlag: ${frm.doc.custom_flag || ''}
\tPort: ${frm.doc.custom_port || ''}
\tETA: ${frm.doc.custom_eta ? frm.doc.custom_eta.toString() : ''}
Items and Quantities Example:\n`;

        if (frm.doc.items && frm.doc.items.length > 0) {
            frm.doc.items.forEach(item => {
                summary += `\t${item.qty} ${item.uom} ${item.item_name}\n`;
            });
        }

        frm.set_value('custom_rfq_summary', summary);
    }
});
