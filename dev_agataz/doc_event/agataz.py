import frappe
import json
from datetime import datetime

frappe.utils.logger.set_log_level("DEBUG")
logger = frappe.logger("1111111_agataz", allow_site=True, file_count=50)

@frappe.whitelist()
def get_sales_order_items(sales_order_id):
    """Get items from a single Sales Order."""
    sales_order = frappe.get_doc("Sales Order", sales_order_id)
    sales_rows = []

    for item in sales_order.items:
        if item.item_code:
            sales_rows.append({
                "sales_order": sales_order.name,
                "item_name": item.item_code,
                "qty": item.qty,
                "rate": item.rate,
                "amount": item.amount
            })

    return sales_rows
 

@frappe.whitelist()
def get_purchase_order_items(purchase_orders_id):
    all_items = []
    if isinstance(purchase_orders_id, str):
        try:
            purchase_orders_id = json.loads(purchase_orders_id)
        except json.JSONDecodeError:
            frappe.throw("Invalid JSON format for purchase_orders_id.")
    
    for po_id in purchase_orders_id:
        po = frappe.get_doc("Purchase Order", po_id)
        for item in po.items:
            if item.item_code:
                all_items.append({
                    "purchase_order": po.name,
                    "item_name": item.item_code,
                    "qty": item.qty,
                    "rate": item.rate,
                    "amount": item.amount
                })
    return all_items


@frappe.whitelist()
def generate_reference_number(category):
    product_type = ""
    if category == "Lubs":
        product_type = "L"
    elif category == "Bunker":
        product_type = "R"

    user = frappe.get_doc("User", frappe.session.user)
    name_parts = (user.first_name or "").split() + (user.last_name or "").split()
    initials = "".join([part[0] for part in name_parts[:2]]).upper() or "XX"
    if len(initials) < 2:
        initials = (initials + "X")[:2]

    settings = frappe.get_single("Agataz Settings")

    current_year = datetime.now().year
    year_suffix = datetime.now().strftime("%y")

    # First-time setup
    if not settings.last_reference_year:
        if not settings.reference_number_start:
            frappe.throw(
                "It appears that 'Reference Number Start' has not been set in Agataz Settings. "
                "As this is the first time generating a reference number, setting a 'Reference Number Start' is mandatory. "
                "Please note that starting next year, the reference number will automatically reset to 100."
            )
        else:
            number = int(settings.reference_number_start)
        settings.reference_count = number + 1
        settings.last_reference_year = current_year


    elif int(settings.last_reference_year) < current_year:
            number = 100
            settings.reference_count = number + 1
            settings.last_reference_year = current_year
    
    # Normal case
    else:
        number = int(settings.reference_count or 100)
        settings.reference_count = number + 1        
    
    settings.save(ignore_permissions=True)

    ref_number = f"REF {product_type}{initials} {year_suffix} - {number}"
    return ref_number

def check_from_item_category(doc, method):
    categories = set()

    for item in doc.items:
        if item.item_group == "Products":
            item_doc = frappe.get_doc("Item", item.item_code)
            if not hasattr(item_doc, "custom_category"):
                frappe.throw(f"Item {item.item_code} does not have a 'category' field.")
            categories.add(item_doc.custom_category)

    if len(categories) > 1:
        frappe.throw("All 'Products' items in this Sales Order must belong to the same category.")


@frappe.whitelist()
def update_reference_number(category, reference_number):
    if category == "Lubs":
        product_type = "L"
    elif category == "Bunker":
        product_type = "R"
    
    ref_list = list(reference_number)
    ref_list[4] = product_type
    updated_ref = "".join(ref_list)
    return updated_ref


def add_vessel_info_in_sales_invoice(doc, method):
    if doc.custom_vessel:
        try:
            vessel_doc = frappe.get_doc('Vessels', doc.custom_vessel)            
            doc.custom_vessel_name = vessel_doc.vessel_name
            doc.custom_flag = vessel_doc.flag
            
        except Exception as e:
            frappe.log_error(f"Error fetching vessel info: {str(e)}", "Vessel Info Error")