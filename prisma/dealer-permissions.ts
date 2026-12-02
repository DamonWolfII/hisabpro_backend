export const dealerPermissions = [
  // Dashboard
  ["dashboard", "view"],

  // Products and categories
  ["products", "view"],
  ["products", "create"],
  ["products", "update"],
  ["products", "archive"],
  ["categories", "manage"],
  ["units", "manage"],

  // Inventory and warehouses
  ["inventory", "view"],
  ["inventory", "adjust"],
  ["inventory", "approve_adjustment"],
  ["inventory", "transfer"],
  ["inventory", "approve_transfer"],
  ["warehouses", "view"],
  ["warehouses", "manage"],

  // Sales
  ["sales", "view"],
  ["sales", "create"],
  ["sales", "update"],
  ["sales", "cancel"],
  ["sales", "approve_cancel"],
  ["sales", "return"],
  ["sales", "approve_return"],

  // Purchases
  ["purchases", "view"],
  ["purchases", "create"],
  ["purchases", "update"],
  ["purchases", "cancel"],
  ["purchases", "approve_cancel"],
  ["purchases", "return"],
  ["purchases", "approve_return"],

  // Customers and suppliers
  ["customers", "view"],
  ["customers", "create"],
  ["customers", "update"],
  ["customers", "archive"],
  ["suppliers", "view"],
  ["suppliers", "create"],
  ["suppliers", "update"],
  ["suppliers", "archive"],

  // Payments and financial accounts
  ["payments", "view"],
  ["payments", "create"],
  ["payments", "allocate"],
  ["payments", "refund"],
  ["payments", "approve_refund"],
  ["accounts", "view"],
  ["accounts", "manage"],
  ["accounts", "transfer"],

  // Expenses
  ["expenses", "view"],
  ["expenses", "create"],
  ["expenses", "update"],
  ["expenses", "approve"],
  ["expenses", "cancel"],

  // Accounting and ledgers
  ["accounting", "view"],
  ["accounting", "create_journal"],
  ["accounting", "close_period"],
  ["accounting", "reopen_period"],
  ["ledgers", "view"],

  // Reports and exports
  ["reports", "view"],
  ["reports", "export"],

  // Staff and role management
  ["users", "view"],
  ["users", "invite"],
  ["users", "update"],
  ["users", "deactivate"],
  ["roles", "view"],
  ["roles", "manage"],

  // Branch management
  ["branches", "view"],
  ["branches", "create"],
  ["branches", "update"],
  ["branches", "deactivate"],

  // Business settings
  ["settings", "view"],
  ["settings", "update"],
  ["invoice_templates", "manage"],
  ["fiscal_year", "manage"],
  ["opening_balances", "manage"],

  // Audit history
  ["audit", "view"],

  // POS
  ["pos", "open_register"],
  ["pos", "close_register"],
  ["pos", "approve_discrepancy"],
] as const;

export const dealerPermissionRecords = dealerPermissions.map(
  ([module, action]) => ({
    module,
    action,
    code: `dealer.${module}.${action}`,
    description: `${action.replaceAll("_", " ")} ${module}`,
  }),
);
