app_name = "dev_agataz"
app_title = "Agataz"
app_publisher = "	"
app_description = "	"
app_email = "dev-agataz@mail.com"
app_license = "mit"

# Apps
# ------------------

# required_apps = []

# Each item in the list will be shown as an app in the apps page
# add_to_apps_screen = [
# 	{
# 		"name": "dev_agataz",
# 		"logo": "/assets/dev_agataz/logo.png",
# 		"title": "Dev Agataz",
# 		"route": "/dev_agataz",
# 		"has_permission": "dev_agataz.api.permission.has_app_permission"
# 	}
# ]

# Includes in <head>
# ------------------

# include js, css files in header of desk.html
# app_include_css = "/assets/dev_agataz/css/dev_agataz.css"
# app_include_js = "/assets/dev_agataz/js/dev_agataz.js"

# include js, css files in header of web template
# web_include_css = "/assets/dev_agataz/css/dev_agataz.css"
# web_include_js = "/assets/dev_agataz/js/dev_agataz.js"

# include custom scss in every website theme (without file extension ".scss")
# website_theme_scss = "dev_agataz/public/scss/website"

# include js, css files in header of web form
# webform_include_js = {"doctype": "public/js/doctype.js"}
# webform_include_css = {"doctype": "public/css/doctype.css"}

# include js in page
# page_js = {"page" : "public/js/file.js"}

# include js in doctype views
doctype_js = {
    "Request for Quotation": "public/js/request_for_quotation.js",
    "Supplier Quotation": "public/js/supplier_quotation.js",
    "Quotation": "public/js/quotation.js",
    "Purchase Order": "public/js/purchase_order.js",
    "Sales Order": "public/js/sales_order.js",
    "Sales Invoice": "public/js/sales_invoice.js"
    }
# doctype_list_js = {"doctype" : "public/js/doctype_list.js"}
# doctype_tree_js = {"doctype" : "public/js/doctype_tree.js"}
# doctype_calendar_js = {"doctype" : "public/js/doctype_calendar.js"}

# Svg Icons
# ------------------
# include app icons in desk
# app_include_icons = "dev_agataz/public/icons.svg"

# Home Pages
# ----------

# application home page (will override Website Settings)
# home_page = "login"

# website user home page (by Role)
# role_home_page = {
# 	"Role": "home_page"
# }

# Generators
# ----------

# automatically create page for each record of this doctype
# website_generators = ["Web Page"]

# Jinja
# ----------

# add methods and filters to jinja environment
# jinja = {
# 	"methods": "dev_agataz.utils.jinja_methods",
# 	"filters": "dev_agataz.utils.jinja_filters"
# }

# Installation
# ------------

# before_install = "dev_agataz.install.before_install"
# after_install = "dev_agataz.install.after_install"

# Uninstallation
# ------------

# before_uninstall = "dev_agataz.uninstall.before_uninstall"
# after_uninstall = "dev_agataz.uninstall.after_uninstall"

# Integration Setup
# ------------------
# To set up dependencies/integrations with other apps
# Name of the app being installed is passed as an argument

# before_app_install = "dev_agataz.utils.before_app_install"
# after_app_install = "dev_agataz.utils.after_app_install"

# Integration Cleanup
# -------------------
# To clean up dependencies/integrations with other apps
# Name of the app being uninstalled is passed as an argument

# before_app_uninstall = "dev_agataz.utils.before_app_uninstall"
# after_app_uninstall = "dev_agataz.utils.after_app_uninstall"

# Desk Notifications
# ------------------
# See frappe.core.notifications.get_notification_config

# notification_config = "dev_agataz.notifications.get_notification_config"

# Permissions
# -----------
# Permissions evaluated in scripted ways

# permission_query_conditions = {
# 	"Event": "frappe.desk.doctype.event.event.get_permission_query_conditions",
# }
#
# has_permission = {
# 	"Event": "frappe.desk.doctype.event.event.has_permission",
# }

# DocType Class
# ---------------
# Override standard doctype classes

override_doctype_class = {
	"Opening Invoice Creation Tool": "dev_agataz.overrides.OpeningInvoiceCreationTool"
}

# Document Events
# ---------------
# Hook on document methods and events

doc_events = {
	"Sales Order": {
		"validate": "dev_agataz.doc_event.agataz.check_from_item_category",
	},
    "Sales Invoice": {
		"before_save": "dev_agataz.doc_event.agataz.add_vessel_info_in_sales_invoice",
	}

}

# Scheduled Tasks
# ---------------

# scheduler_events = {
# 	"all": [
# 		"dev_agataz.tasks.all"
# 	],
# 	"daily": [
# 		"dev_agataz.tasks.daily"
# 	],
# 	"hourly": [
# 		"dev_agataz.tasks.hourly"
# 	],
# 	"weekly": [
# 		"dev_agataz.tasks.weekly"
# 	],
# 	"monthly": [
# 		"dev_agataz.tasks.monthly"
# 	],
# }

# Testing
# -------

# before_tests = "dev_agataz.install.before_tests"

# Overriding Methods
# ------------------------------
#
# override_whitelisted_methods = {
# 	"frappe.desk.doctype.event.event.get_events": "dev_agataz.event.get_events"
# }
#
# each overriding function accepts a `data` argument;
# generated from the base implementation of the doctype dashboard,
# along with any modifications made in other Frappe apps
# override_doctype_dashboards = {
# 	"Task": "dev_agataz.task.get_dashboard_data"
# }

# exempt linked doctypes from being automatically cancelled
#
# auto_cancel_exempted_doctypes = ["Auto Repeat"]

# Ignore links to specified DocTypes when deleting documents
# -----------------------------------------------------------

# ignore_links_on_delete = ["Communication", "ToDo"]

# Request Events
# ----------------
# before_request = ["dev_agataz.utils.before_request"]
# after_request = ["dev_agataz.utils.after_request"]

# Job Events
# ----------
# before_job = ["dev_agataz.utils.before_job"]
# after_job = ["dev_agataz.utils.after_job"]

# User Data Protection
# --------------------

# user_data_fields = [
# 	{
# 		"doctype": "{doctype_1}",
# 		"filter_by": "{filter_by}",
# 		"redact_fields": ["{field_1}", "{field_2}"],
# 		"partial": 1,
# 	},
# 	{
# 		"doctype": "{doctype_2}",
# 		"filter_by": "{filter_by}",
# 		"partial": 1,
# 	},
# 	{
# 		"doctype": "{doctype_3}",
# 		"strict": False,
# 	},
# 	{
# 		"doctype": "{doctype_4}"
# 	}
# ]

# Authentication and authorization
# --------------------------------

# auth_hooks = [
# 	"dev_agataz.auth.validate"
# ]

# Automatically update python controller files with type annotations for this app.
# export_python_type_annotations = True

# default_log_clearing_doctypes = {
# 	"Logging DocType Name": 30  # days to retain logs
# }

