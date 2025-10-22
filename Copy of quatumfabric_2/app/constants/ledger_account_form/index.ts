export interface FormValues {
  id: string;
  name: string;
  description: string;
  currency: string;
  customCurrency: string;
  currencyExponent: number | null;
  normalBalance: string;
  ledgerId: string;
  category: Array<{ label: string; value: string }>;
  categoryError: string | null;
  metadata: Record<string, string>;
}

export interface LedgerAccountFieldProps {
  field: {
    name: string;
    onBlur: () => void;
    onChange: (value: string) => void;
    value: string;
  };
  form?: {
    initialValues: FormValues;
    values: FormValues;
    errors: Record<string, unknown>;
    touched: Record<string, unknown>;
    setFieldValue: (field: string, value: string | number | boolean) => void;
  };
}

export const CUSTOM_CURRENCY_OPTION = "Custom Currency";
