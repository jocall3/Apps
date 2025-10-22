export const ONBOARDING = {
  ACTIONS: {
    BACK_BUTTON: "back_button",
    INSTANT_BANK: "instant_bank",
    TRADITIONAL_BANK: "traditional_bank",
    GO_TO_SANDBOX: "go_to_sandbox",
    HOW_MODERN_TREASURY_WORKS_WITH_BANKS:
      "how_modern_treasury_works_with_banks",
    SCHEDULE_CALL: "schedule_call",
  },
  EVENTS: {
    BACK_BUTTON_CLICKED: "onboarding_back_button clicked",
    INSTANT_BANK_CLICKED: "onboarding_instant_bank clicked",
    TRADITIONAL_BANK_CLICKED: "onboarding_traditional_bank clicked",
    EXPLORE_SANDBOX_CLICKED: "onboarding_explore_sandbox clicked",
    HOW_IT_WORKS_CLICKED: "onboarding_how_it_works clicked",
    COMPLETED: "onboarding completed",
    REDIRECT_TO_INCREASE: "user redirected_to_increase",
  },
  SOURCES: {
    INSTANT_BANK: "instant_bank",
    TRADITIONAL_BANK: "traditional_bank",
  },
};

export const ACCOUNT_CAPABILITIES = {
  DETAILS_BUTTON_SHOW: "account_capability_details showed",
  DETAILS_BUTTON_HIDE: "account_capability_details hidden",
};

export const APP_SOURCES = {
  ONBOARDING: "onboarding",
  PARTNER_SEARCH: "partner_search",
};

export const DASHBOARD_EVENTS = {
  DASHBOARD_LINK_CLICKED: "dashboard_link clicked",
  DASHBOARD_TOGGLE_CLICKED: "dashboard_toggle clicked",
  DASHBOARD_FILTER_SELECTED: "dashboard_filter changed",
};

export const FILTER_AREA_EVENTS = {
  FILTER_AREA_CHANGED: "filter_area changed",
};

export const REVERSE_MODAL_EVENTS = {
  REVERSE_MODAL_SUBMIT_BUTTON_CLICKED:
    "reverse_payment_order_modal_submit_button clicked",
  REVERSE_MODAL_BACK_BUTTON_CLICKED:
    "reverse_payment_order_modal_back_button clicked",
  REVERSE_MODAL_OPENED: "reverse_payment_order_modal opened",
};

export const PRODUCT_TOUR_EVENTS = {
  PRODUCT_TOUR_ELEMENT_CLICKED: "product_tour_element clicked",
};

export const HELP_BUTTON_EVENTS = {
  HELP_BUTTON_CLICKED: "help_button clicked",
};

export const SECTION_NAVIGATION_EVENTS = {
  SECTION_NAVIGATION_CLICKED: "navigation_section clicked",
};

export const VIRTUAL_ACCOUNT_EVENTS = {
  CREATE_VIRTUAL_ACCOUNT_FORM_SUBMITTED:
    "create_virtual_account_form submitted",
  UPDATE_VIRTUAL_ACCOUNT_FORM_SUBMITTED:
    "update_virtual_account_form submitted",
  DELETE_VIRTUAL_ACCOUNT_BUTTON_CLICKED:
    "delete_virtual_account_button clicked",
};

export const LEDGERS_EVENTS = {
  GET_IN_TOUCH_CLICKED: "ledgers_get_in_touch clicked",
  GET_STARTED_CLICKED: "ledgers_get_started clicked",
  LEDGERABLE_EVENTS_GET_STARTED_CLICKED:
    "ledgerable_events_get_started clicked",
  COPY_CREATE_LEDGER_CLICKED: "ledgers_copy_create_ledger clicked",
  COPY_CREATE_LEDGER_ACCOUNT_CLICKED:
    "ledgers_copy_create_ledger_account clicked",
  COPY_CREATE_LEDGER_ACCOUNT_CATEGORY_CLICKED:
    "ledger_copy_create_ledger_account_category_clicked",
  COPY_CREATE_LEDGER_ACCOUNT_SETTLEMENT_CLICKED:
    "ledger_copy_create_ledger_account_settlement_clicked",
  COPY_CREATE_LEDGER_TRANSACTIONS_CLICKED:
    "ledger_copy_create_ledger_transaction clicked",
  ONBOARDING_START_CLICKED: "ledgers_onboarding_start clicked",
  ONBOARDING_COMPLETE_CLICKED: "ledgers_onboarding_complete clicked",
  CREATE_LEDGER_TRANSACTION_REVERSAL_CLICKED:
    "ledgers_create_ledger_transaction_reversal clicked",
  CREATE_LEDGER_ACCOUNT_CATEGORY_CLICKED:
    "ledgers_create_ledger_account_category clicked",
  CREATE_LEDGER_ACCOUNT_CLICKED: "ledgers_create_ledger_account clicked",
  CREATE_LEDGER_CLICKED: "ledgers_create_ledger clicked",
  CREATE_LEDGER_TRANSACTION_CLICKED:
    "ledgers_create_ledger_transaction clicked",
  CREATE_LEDGER_ACCOUNT_SETTLEMENT_CLICKED:
    "ledgers_create_ledger_account_settlement clicked",
  UPDATE_LEDGER_TRANSACTION_CLICKED:
    "ledgers_update_ledger_transaction clicked",
  DELETE_LEDGER_ACCOUNT_CLICKED: "ledgers_delete_ledger_account clicked",
};

export const BULK_IMPORT_EVENTS = {
  IMPORT_BUTTON_CLICKED: "import_button clicked",
  CSV_DOWNLOADED: "csv downloaded",
};

export const CUSTOM_COLUMN_EVENTS = {
  CUSTOM_COLUMN_CLICKED: "custom_column clicked",
  CUSTOM_COLUMN_SEARCHED: "custom_column searched",
  CUSTOM_COLUMN_SELECTED: "custom_column selected",
  CUSTOM_COLUMN_UNSELECTED: "custom_column unselected",
};

export const GO_LIVE_EVENTS = {
  PRODUCT_CONTACT_SALES_FORM_SUBMITTED: "product_contact_sales_form submitted",
};

export const CHILIPIPER_EVENTS = {
  LOADING_FAILED: "chilipiper_loading-failed",
};

export const FILE_TRANSFER_EVENTS = {
  DOWNLOAD_FILE_CLICKED: "download_file clicked",
};

export const PARTNER_SEARCH = {
  ACTIONS: {
    BACK_BUTTON: "back_button",
    BANK_RELATIONSHIPS_SELECTION: "bank_relationships_selection",
    EXISTING_BANKS_SELECTION: "existing_banks_selection",
    DIRECT_TRANSMISSION_SELECTION: "direct_transmission_selection",
    FUNDING_INFO_SELECTION: "funding_info_selection",
    ACTIVE_COMPLIANCE_SELECTION: "active_compliance_selection",
    ABOUT_COMPANY_SELECTION: "about_company_selection",
    PAYMENTS_USE_CASE_SELECTION: "payments_use_case_selection",
    COMPLIANCE_DESCRIPTION_SELECTION: "compliance_description_selection",
    GO_LIVE_GOALS_SELECTION: "go_live_goals_selection",
    HAS_EXISTING_BANKS_SELECTION: "has_existing_banks_selection",
  },
  EVENTS: {
    BACK_BUTTON_CLICKED: "partner_search_back_button clicked",
    EXPLORE_SANDBOX_CLICKED: "partner_search_explore_sandbox clicked",
    BEGIN_PARTNER_SEARCH_CLICKED: "partner_search_begin_search clicked",
    ADD_EXISTING_BANKS_CONTINUE_CLICKED:
      "partner_search_add_existing_banks clicked",
    HAS_EXISTING_BANKS_CONTINUE_CLICKED:
      "partner_search_has_existing_banks clicked",
    EXISTING_BANK_ADDED: "partner_search_add_existing_banks added",
    EXISTING_BANK_REMOVED: "partner_search_add_existing_banks removed",
    EXISTING_BANK_USER_REPORTED_PARTNER_NAME_ADDED:
      "partner_search_add_existing_banks_user_reported_partner_name added",
    EXISTING_BANK_USER_REPORTED_PARTNER_NAME_REMOVED:
      "partner_search_add_existing_banks_user_reported_partner_name removed",
    DIRECT_TRANSMISSION_SELECTED: "partner_search_direct_transmission selected",
    FUNDING_INFO_ADDED: "partner_search_funding added",
    COMPLIANCE_START_CLICKED: "partner_search_compliance_start clicked",
    ABOUT_COMPANY_ADDED: "partner_search_about_company added",
    PAYMENTS_USE_CASE_ADDED: "payments_use_case added",
    COMPLIANCE_DESCRIPTION_ADDED: "partner_search_compliance_description added",
    GO_LIVE_GOALS_ADDED: "partner_search_go_live_goals added",
  },
};

export const SIGN_UP_EVENTS = {
  SANDBOX_SIGNUP_FRONTEND_COMPLETED: "sandbox_signup_frontend completed",
  SANDBOX_SIGNUP_EMAIL_ADDRESS_VERIFIED:
    "sandbox_signup_email_address verified",
  EXIT_BUTTON_CLICKED: "sandbox_signup exited",
  USER_CHECKED_TOS_CHECKBOX: "tos_checkbox checked",
};

export const GETTING_STARTED_EVENTS = {
  CTA_CLICKED: "cta clicked",
};

export const PAYMENT_ORDER_FORM_EVENTS = {
  ERROR: "payment_order_form error",
  INLINE_COUNTERPARTY: "inline_counterparty created",
  EMBEDDED_LEDGER_TRANSACTION:
    "embedded_ledger_transaction_in_payment_order_form created",
};

export const EXPECTED_PAYMENT_FORM_EVENTS = {
  EMBEDDED_LEDGER_TRANSACTION:
    "embedded_ledger_transaction_in_expected_payment_form created",
};

export const ACTION_CLICKED = "action clicked";

export const GETTING_STARTED_ACTIONS = {
  CONTACT_AN_ADVISOR: "contact_an_advisor",
  INVITE_TEAM: "invite_team",
  LEARN_MORE: "learn_more",
  REQUEST_ACCESS_COMPLIANCE: "request_access_compliance",
  SCHEDULE_A_CALL: "schedule_a_call",
  START_A_LEDGER: "start_a_ledger",
  START_PARTNER_SEARCH: "start_partner_search",
  TEST_SANDBOX: "test_sandbox",
  VIEW_COMPLIANCE_DOCS: "view_compliance_docs",
  VIEW_HELP_CENTER: "view_help_center",
  VIEW_LEDGERS_DOCS: "view_ledgers_docs",
  VIEW_VIRTUAL_ACCOUNTS_DOCS: "view_virtual_account_docs",
  GET_STARTED_PAYMENTS: "get_started_payments",
  GET_STARTED_LEDGERS: "get_started_ledgers",
  GET_STARTED_VIRTUAL_ACCOUNTS: "get_started_virtual_accounts",
  GET_STARTED_COMPLIANCE: "get_started_compliance",
  VIEW_PAYMENTS_HOME: "view_payments_home",
  VIEW_LEDGERS_HOME: "view_ledgers_home",
  VIEW_VIRTUAL_ACCOUNTS_HOME: "view_virtual_accounts_home",
  VIEW_COMPLIANCE_HOME: "view_compliance_home",
  BUILD_WALLET_LEDGER: "build_wallet_ledger",
  BUILD_MARKETPLACE_LEDGER: "build_marketplace_ledger",
  SKIP_LEDGER_TUTORIAL: "skip_ledger_tutorial",
};

export const INVOICE_ACTIONS = {
  DOWNLOAD_PDF_INVOICE: "download_pdf_invoice",
};

export const BULK_REQUEST_ACTIONS = {
  DOWNLOAD_REQUEST_BODY: "download_bulk_request_body",
};

export const EMBEDDED_PANE_ACTIONS = {
  NEXT_PANE_CLICK: "next_pane_click",
};

export const EMBEDDED_PAYMENT_FLOW_ACTIONS = {
  SELECT_PAYMENT_TYPE: "select_payment_type",
};

export const CTA_TYPE = {
  BUTTON: "button",
  LINK: "link",
  CARD: "card",
};

export const QUICK_SWITCH = {
  QUICK_SWITCH_OPENED: "quick_switch_opened",
  QUICK_SWITCH_SEARCHED: "quick_switch_searched",
};

export const SPLIT_RECONCILIATION_ACTIONS = {
  CREATE_EXPECTED_PAYMENT_CLICKED: "create_expected_payment clicked",
  RECONCILED_SELECTED_CLICKED: "reconciled_selected clicked",
  UNDO_RECONCILED_TOAST_CLICKED: "undo_reconciled_selected clicked",
  EMBEDDED_LEDGER_TRANSACTION:
    "embedded_ledger_transaction_in_split_recon_expected_payment_form created",
};

export const RECONCILIATION_RULE_ACTIONS = {
  ACTIVATE_RULE_CLICKED: "activate_rule clicked",
  DEACTIVATE_RULE_CLICKED: "deactivate_rule clicked",
};

export const ACCOUNT_GROUP_ACTIONS = {
  CREATE_NEW_ACCOUNT_GROUP_CLICKED: "create_new_account_group clicked",
  ADD_ALL_ACCOUNTS_CLICKED: "add_all_accounts clicked",
  REMOVE_ALL_ACCOUNTS_CLICKED: "remove_all_accounts clicked",
  LOAD_MORE_ACCOUNTS_CLICKED: "load_more_accounts clicked",
  SAVE_ACCOUNT_GROUP_CLICKED: "save_account_group clicked",
};

export const ACCOUNT_ACTIONS = {
  CHANGED_GLOBAL_DATE_FILTER: "changed_global_date_filter clicked",
  CHANGED_WIDGET_DATE_FILTER: "changed_widget_date_filter clicked",
  CHANGED_GLOBAL_CURRENCY_FILTER: "changed_global_currency_filter clicked",
  CHANGED_WIDGET_CURRENCY_FILTER: "changed_widget_currency_filter clicked",
};

export const SANDBOX_SETTING_ACTIONS = {
  RESET_SANDBOX_CLICKED: "reset_sandbox_clicked",
};

export const CASH_PLANNING_ACTIONS = {
  EXPORT_TABLE_CLICKED: "export_cash_planning_table clicked",
  TABLE_CHANGED_GROUP_FILTER: "changed_cash_planning_table_group_filter",
};

export const TRANSACTION_ACTIONS = {
  UNRECONCILED_DETAIL_CLICKED: "unreconciled_detail clicked",
  BULK_UNRECONCILED_CLICKED: "bulk_unreconciled clicked",
};

export const SHOW_FAVORITES = {
  SHOW_FAVORITES_CLICKED: "show_favorites clicked",
  SHOW_FAVORITES_UNCLICKED: "show_favorites unclicked",
};
