// Copyright (c) 2025, 	 and contributors
// For license information, please see license.txt

frappe.ui.form.on("Sales Summary Deal", {
    onload: function(frm) {
        frappe.db.get_single_value('Agataz Settings', 'ceo')
            .then(value => {
                frm.set_value('ceo', value);
            });
        frappe.db.get_single_value('Agataz Settings', 'finance_dept')
            .then(value => {
                frm.set_value('finance_dept', value);
            });
        frappe.db.get_single_value('Agataz Settings', 'invoicing_dept')
            .then(value => {
                frm.set_value('invoicing_dept', value);
            });
        frappe.call({
        method: "frappe.client.get",
        args: {
            doctype: "User",
            name: frappe.session.user
        },
        callback: function(r) {
            if (r.message) {
                const full_name = `${r.message.first_name || ''} ${r.message.last_name || ''}`.trim();
                frm.set_value('trader_name', full_name);
            }
        }
    });
        },
	before_save(frm) {
        calculate_order_total(frm);
        calculate_purchase_total(frm);
        calculate_and_set_gross_profit(frm);
	},

    sales_order: function(frm) {
        if (!frm.doc.sales_order) {
            return;
        }
        frappe.db.get_doc('Sales Order', frm.doc.sales_order).then(doc => {
            frm.set_value('reference_number', doc.custom_reference_number);
            frm.set_value('imo_number', doc.custom_vessel);
            frm.set_value('vessel_name', doc.custom_vessel_name);
            frm.set_value('delivery_date', doc.delivery_date);
            const port_value = doc.custom_port === 'Russia' ? 'NA' : doc.custom_port;
            frm.set_value('port', port_value);

            frm.refresh_field('reference_number');
            frm.refresh_field('imo_number');
            frm.refresh_field('vessel_name');
            frm.refresh_field('port');
            frm.refresh_field('delivery_date');
        });
       frappe.call({
                method: "dev_agataz.doc_event.agataz.get_sales_order_items",
                args: {
                    sales_order_id: frm.doc.sales_order
                },
                callback: function(r) {
                    if (r.message) {
                        // Replace with your actual child table fieldname
                        frm.clear_table("sales_order_items");

                        r.message.forEach(function(item) {
                            let row = frm.add_child("sales_order_items");
                            row.sales_order = item.sales_order;
                            row.item_name = item.item_name;
                            row.qty = item.qty;
                            row.rate = item.rate;
                            row.amount = item.amount;
                        });

                        frm.refresh_field("sales_order_items");
                    }
                calculate_order_total(frm);
                calculate_and_set_gross_profit(frm);
                }
            });
    
        // if (!Array.isArray(frm.doc.sales_order) || frm.doc.sales_order.length === 0) {
        //     return;
        // }
        // const sales_order_names = frm.doc.sales_order.map(row => row.sales_order);
        // frappe.db.get_doc('Sales Order', sales_order_names[0]).then(doc => {
        //     frm.set_value('reference_number', doc.custom_reference_number);
        //     frm.set_value('imo_number', doc.custom_vessel);
        //     frm.set_value('vessel_name', doc.custom_vessel_name);
        //     frm.set_value('delivery_date', doc.delivery_date);
        //     const port_value = doc.custom_port === 'Russia' ? 'NA' : doc.custom_port;
        //     frm.set_value('port', port_value);
            
        //     frm.refresh_field('reference_number')
        //     frm.refresh_field('imo_number')
        //     frm.refresh_field('vessel_name')
        //     frm.refresh_field('port')
        //     frm.refresh_field('delivery_date')

        // })
        // // frappe.call({
        //     method: "dev_agataz.doc_event.agataz.get_sales_order_items",
        //     args: {
        //         sales_order_id: sales_order_names.slice(0, 3)  // Limit to 3 Sales Orders
        //     },
        //     callback: function(response) {
        //         if (response.message) {
        //             // Clear all 3 child tables
        //             frm.clear_table("sales_order_items");
        //             frm.clear_table("2_sales_order_items");
        //             frm.clear_table("3_sales_order_items");

        //             const table_map = {
        //                 0: "sales_order_items",
        //                 1: "2_sales_order_items",
        //                 2: "3_sales_order_items"
        //             };

        //             // Group items by order of sales_order_names
        //             const grouped_items = {};
        //             sales_order_names.slice(0, 3).forEach(order => {
        //                 grouped_items[order] = response.message.filter(item => item.sales_order === order);
        //             });

        //             // Populate child tables and set due dates
        //             sales_order_names.slice(0, 3).forEach((so_name, index) => {
        //                 const table_field = table_map[index];
        //                 if (!table_field) return;

        //                 // Set due date for each SO
        //                 const due_field = ["sales_order_due_date", "sales_order_due_date2", "sales_order_due_date3"][index];
        //                 if (due_field) {
        //                     set_sales_order_due_date(so_name, due_field, frm);
        //                 }
        //                 const terms_field = ["sales_order_terms", "sales_order_terms2", "sales_order_terms3"][index];
        //                 if (terms_field) {
        //                     set_sales_order_terms_of_payment(so_name, terms_field, frm);
        //                 }

        //                 // Add rows
        //                 const items = grouped_items[so_name] || [];
        //                 items.forEach(item => {
        //                     let row = frm.add_child(table_field);
        //                     row.item_name = item.item_name;
        //                     row.qty = item.qty;
        //                     row.rate = item.rate;
        //                     row.amount = item.amount;
        //                 });

        //                 frm.refresh_field(table_field);
        //             });

        //             calculate_order_total(frm);
        //             calculate_and_set_gross_profit(frm);
        //         }
        //     }
        // });

    },

purchase_orders: function(frm) {
    if (!frm.doc.purchase_orders || frm.doc.purchase_orders.length === 0) return;

    const purchase_order_names = frm.doc.purchase_orders.map(row => row.purchase_order).slice(0, 3);  // Limit to 3

    frappe.call({
        method: "dev_agataz.doc_event.agataz.get_purchase_order_items",
        args: {
            purchase_orders_id: purchase_order_names
        },
        callback: function(response) {
            if (response.message) {
                // Clear all 3 child tables
                frm.clear_table("purchase_order");
                frm.clear_table("2_purchase_order");
                frm.clear_table("3_purchase_order");

                const table_map = {
                    0: "purchase_order",
                    1: "2_purchase_order",
                    2: "3_purchase_order"
                };

                const due_date_fields = [
                    'purchase_order_due_date',
                    'purchase_order_due_date2',
                    'purchase_order_due_date3'
                ];
                
                const terms_fields = [
                    'purchase_order_terms',
                    'purchase_order_terms2',
                    'purchase_order_terms3'
                ];
                
                // Group items by purchase_order name
                const grouped_items = {};
                response.message.forEach(item => {
                    if (!grouped_items[item.purchase_order]) {
                        grouped_items[item.purchase_order] = [];
                    }
                    grouped_items[item.purchase_order].push(item);
                });

                // Fill tables
                purchase_order_names.forEach((po_name, index) => {
                    const table_field = table_map[index];
                    const due_field = due_date_fields[index];
                    const terms_field = terms_fields[index];

                    if (!table_field) return;

                    const items = grouped_items[po_name] || [];
                    items.forEach(item => {
                        let row = frm.add_child(table_field);
                        row.item_name = item.item_name;
                        row.qty = item.qty;
                        row.rate = item.rate;
                        row.amount = item.amount;
                    });

                    frm.refresh_field(table_field);
                    if (due_field) {
                       set_purchase_order_due_date(po_name, due_field, frm);
                    }
                    if (terms_field) {
                    set_purchase_order_terms(po_name, terms_field, frm);
                    }
                });

                calculate_purchase_total(frm);
                calculate_and_set_gross_profit(frm);
            }
        }
    });
}

});

frappe.ui.form.on("sales order items summary", {
    qty: function(frm, cdt, cdn) {
        let row = locals[cdt][cdn];
        calculate_amount(row);
        frm.refresh_field('sales_order_items');
    },
    rate: function(frm, cdt, cdn) {
        let row = locals[cdt][cdn];
        calculate_amount(row);
        frm.refresh_field('sales_order_items');
    }
});

// frappe.ui.form.on("sales order items summary 2", {
//     qty: function(frm, cdt, cdn) {
//         let row = locals[cdt][cdn];
//         calculate_amount(row);
//         frm.refresh_field('2_sales_order_items');
//     },
//     rate: function(frm, cdt, cdn) {
//         let row = locals[cdt][cdn];
//         calculate_amount(row);
//         frm.refresh_field('2_sales_order_items');
//     }
// });

// frappe.ui.form.on("sales order items summary 3", {
//     qty: function(frm, cdt, cdn) {
//         let row = locals[cdt][cdn];
//         calculate_amount(row);
//         frm.refresh_field('3_sales_order_items');
//     },
//     rate: function(frm, cdt, cdn) {
//         let row = locals[cdt][cdn];
//         calculate_amount(row);
//         frm.refresh_field('3_sales_order_items');
//     }
// });

frappe.ui.form.on("purchase order items summary", {
    qty: function(frm, cdt, cdn) {
        let row = locals[cdt][cdn];
        calculate_amount(row);
        frm.refresh_field('purchase_order');
    },
    rate: function(frm, cdt, cdn) {
        let row = locals[cdt][cdn];
        calculate_amount(row);
        frm.refresh_field('purchase_order');
    }
});

frappe.ui.form.on("purchase order items summary 2", {
    qty: function(frm, cdt, cdn) {
        let row = locals[cdt][cdn];
        calculate_amount(row);
        frm.refresh_field('2_purchase_order');
    },
    rate: function(frm, cdt, cdn) {
        let row = locals[cdt][cdn];
        calculate_amount(row);
        frm.refresh_field('2_purchase_order');
    }
});

frappe.ui.form.on("purchase order items summary 3", {
    qty: function(frm, cdt, cdn) {
        let row = locals[cdt][cdn];
        calculate_amount(row);
        frm.refresh_field('3_purchase_order');
    },
    rate: function(frm, cdt, cdn) {
        let row = locals[cdt][cdn];
        calculate_amount(row);
        frm.refresh_field('3_purchase_order');
    }
});

function calculate_amount(row) {
    row.amount = (row.qty || 0) * (row.rate || 0);
}

function calculate_and_set_gross_profit(frm) {
    if (frm.doc.order_total && frm.doc.purchase_total) {
        const order_total = frm.doc.order_total || 0;
        const purchase_total = frm.doc.purchase_total || 0;

        const total_gross_profit = order_total - purchase_total;
        frm.set_value("gross_profit", total_gross_profit);

        const percentage_profit = (total_gross_profit / order_total) * 100;
        frm.set_value("percentage_profit", percentage_profit);
    }
}


function calculate_order_total(frm) {
    let total_orders = 0;

    const tables = [
        frm.doc.sales_order_items || [],
        frm.doc["2_sales_order_items"] || [],
        frm.doc["3_sales_order_items"] || []
    ];

    tables.forEach(table => {
        table.forEach(item => {
            total_orders += item.amount || 0;
        });
    });

    frm.set_value("order_total", total_orders);
}


function calculate_purchase_total(frm) {
    let total_purchase = 0;

    const tables = [
        frm.doc.purchase_order || [],
        frm.doc["2_purchase_order"] || [],
        frm.doc["3_purchase_order"] || []
    ];

    tables.forEach(table => {
        table.forEach(item => {
            total_purchase += item.amount || 0;
        });
    });

    frm.set_value("purchase_total", total_purchase);
}


function set_purchase_order_due_date(purchase_order_name, due_field, frm) {
    frappe.db.get_doc("Purchase Order", purchase_order_name).then(po_doc => {
        const due_date = po_doc.schedule_date || null;
        if (due_date) {
            frm.set_value(due_field, due_date);
            frm.refresh_field(due_field);
        }
    });
}

function set_purchase_order_terms(purchase_order_name, terms_field, frm) {
    frappe.db.get_doc("Purchase Order", purchase_order_name).then(po_doc => {
        const terms = po_doc.payment_terms_template || null;
        if (terms) {
            frm.set_value(terms_field, terms);
            frm.refresh_field(terms_field);
        }
    });
}



function set_sales_order_due_date(sales_order_name, due_field, frm) {
    frappe.db.get_doc("Sales Order", sales_order_name).then(so_doc => {
        const due_date = (so_doc.payment_schedule && so_doc.payment_schedule.length > 0)
            ? so_doc.payment_schedule[0].due_date
            : null;

        if (due_date) {
            frm.set_value(due_field, due_date);
            frm.refresh_field(due_field);
        }
    });
}

function set_sales_order_terms_of_payment(sales_order_name, terms_field, frm) {
    frappe.db.get_doc("Sales Order", sales_order_name).then(so_doc => {
        const terms = (so_doc.payment_schedule && so_doc.payment_schedule.length > 0)
            ? so_doc.payment_schedule[0].payment_term
            : null;
        console.log(terms)
        if (terms) {
            frm.set_value(terms_field, terms);
            frm.refresh_field(terms_field);
        }
    });
}
