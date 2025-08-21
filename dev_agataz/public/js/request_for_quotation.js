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
        let summary = `Good Day,
Kindly send your best available price for the following:
Vessel: ${frm.doc.custom_vessel_name || ''}
IMO: ${frm.doc.custom_vessel || ''}
Port: ${frm.doc.custom_port || ''}
ETA: ${frm.doc.custom_eta ? frm.doc.custom_eta.toString() : ''}
Items and Quantities Example:\n`;

        if (frm.doc.items && frm.doc.items.length > 0) {
            frm.doc.items.forEach(item => {
                summary += `\t${item.qty} ${item.uom} ${item.item_name}\n`;
            });
        }
        
    summary += `\nAgent Note: ${frm.doc.custom_agent_notes || ''}
Remarks: ${frm.doc.custom_remarks || ''}
Thank you in advance.`;

        frm.set_value('custom_rfq_summary', summary);
    }
});
