import frappe
import json
from datetime import datetime

frappe.utils.logger.set_log_level("DEBUG")
logger = frappe.logger("1111111_agataz", allow_site=True, file_count=50)


@frappe.whitelist()
def get_sales_order_items(sales_order_id):
    """Get items from a Sales Order."""
    sales_rows = []
    if isinstance(sales_order_id, str):
        try:
            sales_order_id = json.loads(sales_order_id)
        except json.JSONDecodeError:
            frappe.throw("Invalid JSON format for sales_order_id.")
    for so in sales_order_id:
        sales_order = frappe.get_doc("Sales Order", so)
        for item in sales_order.items:
            if item.item_code:
                sales_rows.append({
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
def generate_reference_number(sales_order):
    doc = frappe.get_doc("Sales Order", sales_order)
    settings = frappe.get_single("Agataz Settings")

    year_suffix = datetime.now().strftime("%y")
    current_year = datetime.now().year
    
    product_type = "R"
    # for item in doc.items:
    #     item_doc = frappe.get_doc("Item", item.item_code)
    #     if item_doc.item_group == "Products":
    #         category = (item_doc.custom_category or "")
    #         if category == "Lubs":
    #             product_type = "L"
    #             break
    #         elif category == "Bunker":
    #             product_type = "R"
    #             break

    full_name = frappe.session.user or ""
    initials = "".join([part[0] for part in full_name.split()[:2]]).upper() or "XX"
    
    # # Handle count logic: reset if year changed
    # if settings.reference_year != current_year:
    #     settings.reference_year = current_year
    #     settings.reference_count = settings.reference_number_start or 100
    # else:
    #     settings.reference_count += 1

    # # Save updated settings
    # settings.save(ignore_permissions=True)

    # # Format reference number
    ref_number = f"REF {product_type}{initials} {year_suffix} - {settings.reference_count}"
    return ref_number

    # ref_number = f"REF {product_type}{initials} {year_suffix} - 100"
    # return ref_number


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


# def send_sales_order_confirmation_email(doc, method):
#     customer_name = doc.customer
#     recipient_email = doc.custom_customer_email  # Assumed to be the email

#     if not recipient_email:
#         return
    
#     subject = f"{doc.name} - Bunker Supply Confirmation (BSC)"
#     message = f"""
#     Dear {customer_name},

#     Thank you for your nomination once more, please find attached our 
#     Bunker Supply Confirmation (BSC).

#     Our confirmed stem is regulated by the terms stated in our GTC: https://agatazenergy.com/terms-conditions/

#     Please check invoice details and postal address in BSC
#     in order to avoid any inconvenience.

#     This Sales Agreement (as defined in the GTC) is valid and binding regardless 
#     of whether the Buyer signs and returns a copy of the hereby to the Seller.
#     """

#     # attachments = []
#     # for attachment in doc.attachments:
#     #     attachments.append({
#     #         "file_url": attachment.file_url
#     #     })

#     frappe.sendmail(
#         recipients=[recipient_email],
#         subject=subject,
#         message=message,
#     )
