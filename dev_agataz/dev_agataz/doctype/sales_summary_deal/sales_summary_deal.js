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
        frappe.db.get_single_value('Agataz Settings', 'trader_name')
            .then(value => {
                frm.set_value('trader_name', value);
            });
        },
	before_save(frm) {
        calculate_order_total(frm);
        calculate_purchase_total(frm);
        calculate_and_set_gross_profit(frm);
	},

    sales_order: function(frm) {
        if (!Array.isArray(frm.doc.sales_order) || frm.doc.sales_order.length === 0) {
            return;
        }
        const sales_order_names = frm.doc.sales_order.map(row => row.sales_order);
        console.log(frm.doc.sales_order)
        frappe.db.get_doc('Sales Order', sales_order_names[0]).then(doc => {
            frm.set_value('reference_number', doc.custom_reference_number);
            frm.set_value('imo_number', doc.custom_vessel);
            frm.set_value('vessel_name', doc.custom_vessel_name);
            frm.set_value('port', doc.custom_port);
            frm.set_value('delivery_date', doc.delivery_date);

            frm.refresh_field('reference_number')
            frm.refresh_field('imo_number')
            frm.refresh_field('vessel_name')
            frm.refresh_field('port')
            frm.refresh_field('delivery_date')

        })
        frappe.call({
            method: "dev_agataz.doc_event.agataz.get_sales_order_items",
            args: {
                sales_order_id: sales_order_names
            },
            callback: function(response) {
                if (response.message) {
                    frm.clear_table("sales_order_items");
                    response.message.forEach(item => {
                        let row = frm.add_child("sales_order_items");
                        row.item_name = item.item_name;
                        row.qty = item.qty;
                        row.rate = item.rate;
                        row.amount = item.amount;
                    });
                        frm.refresh_field("sales_order_items");
                        calculate_order_total(frm);

                    }
            }
        });
        calculate_and_set_gross_profit(frm);
    },
    purchase_orders: function(frm) {
        if (!frm.doc.purchase_orders) {
            return;
        }
        const purchase_order_names = frm.doc.purchase_orders.map(row => row.purchase_order);

        frappe.call({
            method: "dev_agataz.doc_event.agataz.get_purchase_order_items",
            args: {
                purchase_orders_id: purchase_order_names
            },
            callback: function(response) {
                if (response.message) {
                    frm.clear_table("purchase_order");

                    response.message.forEach(item => {
                        let row = frm.add_child("purchase_order");
                        row.item_name = item.item_name;
                        row.qty = item.qty;
                        row.rate = item.rate;
                        row.amount = item.amount;
                    });
                        frm.refresh_field("purchase_order");
                        calculate_purchase_total(frm);

                    }
            }
        });
        calculate_and_set_gross_profit(frm);
    }
});

function calculate_and_set_gross_profit(frm) {
    if(frm.doc.order_total && frm.doc.purchase_total){
        const total_gross_profit = (frm.doc.order_total || 0) - (frm.doc.purchase_total || 0);
        frm.set_value("gross_profit", total_gross_profit);
    }
}

function calculate_order_total(frm) {
    let total_orders = 0;

    (frm.doc.sales_order_items || []).forEach(item => {
        total_orders += item.amount || 0;
    });

    frm.set_value("order_total", total_orders);
}

function calculate_purchase_total(frm) {
    let total_purchase = 0;

    (frm.doc.purchase_order || []).forEach(item => {
        total_purchase += item.amount || 0;
    });

    frm.set_value("purchase_total", total_purchase);
}
