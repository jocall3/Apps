
import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };

// Placeholder types for unresolved symbols
export type DisplayColumn = any;
export type PageInfo = any;
export type User = any;
export type SafeInternalAccount = any;
export type Permission = any;
export type Permissions = any;
export type Role = any;
export type InternalAccount = any;
export type InstanceAbility = any;
export type ConnectionType = any;
export type CurrencyEnum = any;
export type DirectionEnum = any;
export type EftSetting = any;
export type PaymentSubtypeEnum = any;
export type PaymentTypeEnum = any;
export type ReceivingCountriesEnum = any;
export type ValidationError = any;
export type InternalAccountConnection = any;
export type LatestBalance = any;
export type GroupRoleInput = any;
export type DirectoryOrganization = any;
export type Decision__ScoreEnum = any;
export type ProductInput = any;
export type Product = any;
export type ProductInputError = any;
export type RoutingNumberResult = any;
export type OrganizationComplianceSettingInput = any;
export type OrganizationInternalSettingsInput = any;
export type PartnerMatchInput = any;
export type PartnerMatch = any;
export type PartnerSearchInput = any;
export type PartnerSearch = any;
export type OnboardingAnswer__QuestionKeyEnum = any;
export type DisplayColumnOptions__AssociatedEntityLabelFieldTypeEnum = any;
export type PaymentMetrics = any;
export type ReconciliationGroup = any;
export type HistoricalCashFlow = any;
export type ReconciliationMetric = any;
export type Vendor = any;
export type DateTimeFilterInput = any;
export type PlanDetails = any;
export type CounterpartyBulkInput = any;
export type ExpectedPaymentBulkInput = any;
export type InvoiceBulkImportInput = any;
export type PaymentOrderBulkInput = any;
export type Counterparty = any;
export type ExpectedPayment = any;
export type Invoice = any;
export type PaymentOrder = any;
export type FindExpectedPaymentsInput = any;
export type ReconciliationRuleObjectEnum = any;
export type FindTransactionsInput = any;
export type CustomEmailDomain = any;
export type DataIngestionBulkImportType = any;
export type ReviewPaymentOrdersFilterInput = any;
export type ReviewActionEnum = any;
export type ReviewReviewablesFilterInput = any;
export type RuleResourceTypeEnum = any;
export type Decision = any;
export type Reviewer = any;
export type CurrencyBalanceTotal = any;
export type TagColorEnum = any;
export type ErrorEnum = any;
export type Endpoint = any;
export type EndpointAssociation = any;
export type EndpointLabelEnum = any;
export type OperationalStatusEnum = any;
export type Operations__Endpoint = any;
export type VendorConfig = any;
export type VendorSubscription = any;
export type FlexibleInputType = any;
export type VendorIdEnum = any;
export type FormFieldType = any;
export type SelectSimpleOption = any;
export type Transaction = any;
export type CashFlow = any;

const defaultOptions = {} as const;
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: string;
  String: string;
  Boolean: boolean;
  Int: number;
  Float: number;
  BaseScalar: any;
  /**
   * Represents non-fractional signed whole numeric values. Since the value may
   * exceed the size of a 32-bit integer, it's encoded as a string.
   */
  BigInt: any;
  Date: string;
  DateTime: string;
  JSON: string;
  Upload: File;
};

export type AchSetting = {
  __typename?: 'ACHSetting';
  createdAt: Scalars['DateTime'];
  discardedAt?: Maybe<Scalars['DateTime']>;
  id: Scalars['ID'];
  immediateDestination: Scalars['String'];
  immediateDestinationName: Scalars['String'];
  immediateOrigin: Scalars['String'];
  immediateOriginName: Scalars['String'];
  path: Scalars['String'];
  prettyImmediateOrigin: Scalars['String'];
};

/** The connection type for ACHSetting. */
export type AchSettingConnection = {
  __typename?: 'ACHSettingConnection';
  displayColumns: Array<DisplayColumn>;
  /** A list of edges. */
  edges: Array<AchSettingEdge>;
  /** A list of nodes. */
  nodes: Array<AchSetting>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
  totalCount: Scalars['Int'];
};


/** The connection type for ACHSetting. */
export type AchSettingConnectionDisplayColumnsArgs = {
  resource: Scalars['String'];
  viewType: Scalars['String'];
};

/** An edge in a connection. */
export type AchSettingEdge = {
  __typename?: 'ACHSettingEdge';
  /** A cursor for use in pagination. */
  cursor: Scalars['String'];
  /** The item at the end of the edge. */
  node: AchSetting;
};

export type ApiKey = {
  __typename?: 'APIKey';
  createdAt: Scalars['Date'];
  creator?: Maybe<User>;
  decommissionedAt?: Maybe<Scalars['Date']>;
  default: Scalars['Boolean'];
  id: Scalars['ID'];
  internalAccounts: Array<SafeInternalAccount>;
  ipAllowlist?: Maybe<Array<Scalars['String']>>;
  keySecret: Scalars['String'];
  liveMode: Scalars['Boolean'];
  name: Scalars['String'];
  organizationId: Scalars['String'];
  path: Scalars['String'];
  permissions?: Maybe<Array<Permission>>;
  rateLimit: Scalars['Int'];
  roles: Array<Scalars['String']>;
  rolesV2: Array<Role>;
};

/** The connection type for APIKey. */
export type ApiKeyConnection = {
  __typename?: 'APIKeyConnection';
  displayColumns: Array<DisplayColumn>;
  /** A list of edges. */
  edges: Array<ApiKeyEdge>;
  /** A list of nodes. */
  nodes: Array<ApiKey>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
  totalCount: Scalars['Int'];
};


/** The connection type for APIKey. */
export type ApiKeyConnectionDisplayColumnsArgs = {
  resource: Scalars['String'];
  viewType: Scalars['String'];
};

/** An edge in a connection. */
export type ApiKeyEdge = {
  __typename?: 'APIKeyEdge';
  /** A cursor for use in pagination. */
  cursor: Scalars['String'];
  /** The item at the end of the edge. */
  node: ApiKey;
};

export type ApiKeySecret = {
  __typename?: 'APIKeySecret';
  errors: Array<Scalars['String']>;
  secret?: Maybe<Scalars['String']>;
};

export type Abilities = {
  __typename?: 'Abilities';
  APIKey: Ability;
  AccountGroup: Ability;
  ComplianceCase: Ability;
  ComplianceRule: Ability;
  Counterparty: Ability;
  CustomEmailDomain: Ability;
  Event: Ability;
  ExpectedPayment: Ability;
  ExternalAccount: Ability;
  Group: Ability;
  Ledger: Ability;
  LedgerAccount: Ability;
  LedgerAccountCategory: Ability;
  LedgerAccountSettlement: Ability;
  LedgerTransaction: Ability;
  LedgerableEvent: Ability;
  Organization: Ability;
  OrganizationUser: Ability;
  PaperItem: Ability;
  PaymentOrder: Ability;
  PublishableKey: Ability;
  ReconciliationRule: Ability;
  Rule: Ability;
  Transaction: Ability;
  User: Ability;
  WebhookEndpoint: Ability;
  accountsAdmin: Scalars['Boolean'];
};

export type Ability = {
  __typename?: 'Ability';
  canCreate: Scalars['Boolean'];
  canDestroy: Scalars['Boolean'];
  canEdit: Scalars['Boolean'];
  canFullRead: Scalars['Boolean'];
  canRead: Scalars['Boolean'];
  canReviewAll: Scalars['Boolean'];
  canUpdate: Scalars['Boolean'];
};

export type AccountAchSetting = {
  __typename?: 'AccountACHSetting';
  achSetting: AchSetting;
  connectionEndpointLabel?: Maybe<Scalars['String']>;
  createdAt?: Maybe<Scalars['DateTime']>;
  discardedAt?: Maybe<Scalars['DateTime']>;
  id: Scalars['ID'];
  immediateDestination: Scalars['String'];
  immediateDestinationName: Scalars['String'];
  immediateOrigin: Scalars['String'];
  immediateOriginName: Scalars['String'];
  internalAccount: InternalAccount;
  path: Scalars['String'];
  prettyDirection: Scalars['String'];
  prettyImmediateOrigin: Scalars['String'];
};

/** The connection type for AccountACHSetting. */
export type AccountAchSettingConnection = {
  __typename?: 'AccountACHSettingConnection';
  displayColumns: Array<DisplayColumn>;
  /** A list of edges. */
  edges: Array<AccountAchSettingEdge>;
  /** A list of nodes. */
  nodes: Array<AccountAchSetting>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
  totalCount: Scalars['Int'];
};


/** The connection type for AccountACHSetting. */
export type AccountAchSettingConnectionDisplayColumnsArgs = {
  resource: Scalars['String'];
  viewType: Scalars['String'];
};

/** An edge in a connection. */
export type AccountAchSettingEdge = {
  __typename?: 'AccountACHSettingEdge';
  /** A cursor for use in pagination. */
  cursor: Scalars['String'];
  /** The item at the end of the edge. */
  node: AccountAchSetting;
};

export type AccountCapability = InstanceAbility & {
  __typename?: 'AccountCapability';
  accountAchSettings: Array<AccountAchSetting>;
  address?: Maybe<Address>;
  anyCurrency: Scalars['Boolean'];
  bestName: Scalars['String'];
  canCreate: Scalars['Boolean'];
  canDestroy: Scalars['Boolean'];
  canEdit: Scalars['Boolean'];
  canFullRead: Scalars['Boolean'];
  canRead: Scalars['Boolean'];
  canReviewAll: Scalars['Boolean'];
  canUpdate: Scalars['Boolean'];
  connection?: Maybe<ConnectionType>;
  createdAt: Scalars['Date'];
  currencies: Array<CurrencyEnum>;
  currencyTagColors: Array<Scalars['String']>;
  direction: DirectionEnum;
  discardedAt?: Maybe<Scalars['DateTime']>;
  eftSetting?: Maybe<EftSetting>;
  id: Scalars['ID'];
  identifier?: Maybe<Scalars['String']>;
  internalAccount: InternalAccount;
  partyName?: Maybe<Scalars['String']>;
  path: Scalars['String'];
  paymentSubtypeTagColors: Array<Scalars['String']>;
  paymentSubtypes?: Maybe<Array<PaymentSubtypeEnum>>;
  paymentType: PaymentTypeEnum;
  prettyDirection: Scalars['String'];
  prettyPaymentSubtypes?: Maybe<Array<PaymentSubtypeEnum>>;
  prettyPaymentType: Scalars['String'];
  updatedAt: Scalars['Date'];
};

/** The connection type for AccountCapability. */
export type AccountCapabilityConnection = {
  __typename?: 'AccountCapabilityConnection';
  displayColumns: Array<DisplayColumn>;
  /** A list of edges. */
  edges: Array<AccountCapabilityEdge>;
  /** A list of nodes. */
  nodes: Array<AccountCapability>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
  totalCount: Scalars['Int'];
};


/** The connection type for AccountCapability. */
export type AccountCapabilityConnectionDisplayColumnsArgs = {
  resource: Scalars['String'];
  viewType: Scalars['String'];
};

/** An edge in a connection. */
export type AccountCapabilityEdge = {
  __typename?: 'AccountCapabilityEdge';
  /** A cursor for use in pagination. */
  cursor: Scalars['String'];
  /** The item at the end of the edge. */
  node: AccountCapability;
};

export type AccountCollectionFlow = {
  __typename?: 'AccountCollectionFlow';
  clientToken: Scalars['String'];
  counterpartyId: Scalars['ID'];
  id: Scalars['ID'];
  paymentTypes: Array<PaymentTypeEnum>;
  receivingCountries: Array<ReceivingCountriesEnum>;
};

export type AccountCollectionFlowInput = {
  counterpartyId: Scalars['ID'];
  paymentTypes: Array<PaymentTypeEnum>;
  receivingCountries: Array<ReceivingCountriesEnum>;
};

export type AccountDetail = {
  __typename?: 'AccountDetail';
  accountNumber: Scalars['String'];
  accountNumberType: AccountNumberTypeEnum;
  createdAt: Scalars['Date'];
  id: Scalars['ID'];
  parentAccountType: Scalars['String'];
  updatedAt: Scalars['Date'];
};

export type AccountDetailInput = {
  accountNumber: Scalars['String'];
  accountNumberType?: InputMaybe<AccountNumberTypeEnum>;
};

export type AccountDetailInputError = {
  __typename?: 'AccountDetailInputError';
  accountNumber?: Maybe<Scalars['String']>;
  accountNumberType?: Maybe<Scalars['String']>;
  actionErrors?: Maybe<Array<ValidationError>>;
};

export type AccountGroup = {
  __typename?: 'AccountGroup';
  createdAt: Scalars['Date'];
  currency?: Maybe<Scalars['String']>;
  description?: Maybe<Scalars['String']>;
  id: Scalars['ID'];
  internalAccounts: InternalAccountConnection;
  latestBalances: Array<LatestBalance>;
  name: Scalars['String'];
  updatedAt: Scalars['Date'];
};


export type AccountGroupInternalAccountsArgs = {
  after?: InputMaybe<Scalars['String']>;
  before?: InputMaybe<Scalars['String']>;
  first?: InputMaybe<Scalars['Int']>;
  last?: InputMaybe<Scalars['Int']>;
};

/** The connection type for AccountGroup. */
export type AccountGroupConnection = {
  __typename?: 'AccountGroupConnection';
  displayColumns: Array<DisplayColumn>;
  /** A list of edges. */
  edges: Array<AccountGroupEdge>;
  /** A list of nodes. */
  nodes: Array<AccountGroup>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
  totalCount: Scalars['Int'];
};


/** The connection type for AccountGroup. */
export type AccountGroupConnectionDisplayColumnsArgs = {
  resource: Scalars['String'];
  viewType: Scalars['String'];
};

/** An edge in a connection. */
export type AccountGroupEdge = {
  __typename?: 'AccountGroupEdge';
  /** A cursor for use in pagination. */
  cursor: Scalars['String'];
  /** The item at the end of the edge. */
  node: AccountGroup;
};

export type AccountGroupHistoricalBalances = {
  __typename?: 'AccountGroupHistoricalBalances';
  accountGroupId: Scalars['ID'];
  accountGroupName: Scalars['String'];
  amount?: Maybe<Scalars['Float']>;
  asOfDate: Scalars['Date'];
  balanceType: Scalars['String'];
  prettyAmount: Scalars['String'];
};

export type AccountGroupInput = {
  currency?: InputMaybe<Scalars['String']>;
  description?: InputMaybe<Scalars['String']>;
  id?: InputMaybe<Scalars['ID']>;
  internalAccountIds?: InputMaybe<Array<Scalars['ID']>>;
  name?: InputMaybe<Scalars['String']>;
};

export enum AccountNumberTypeEnum {
  AuNumber = 'au_number',
  Clabe = 'clabe',
  HkNumber = 'hk_number',
  Iban = 'iban',
  IdNumber = 'id_number',
  NzNumber = 'nz_number',
  Other = 'other',
  Pan = 'pan',
  SgNumber = 'sg_number',
  WalletAddress = 'wallet_address'
}

export type Accounting__Ledger = {
  __typename?: 'Accounting__Ledger';
  autoSyncCounterpartiesEnabled?: Maybe<Scalars['Boolean']>;
  autoSyncPaymentOrdersEnabled?: Maybe<Scalars['Boolean']>;
  defaultSubsidiaryId?: Maybe<Scalars['ID']>;
  id: Scalars['ID'];
  ledgerClassesEnabled?: Maybe<Scalars['Boolean']>;
  mustReconnectLedger?: Maybe<Scalars['Boolean']>;
  vendor?: Maybe<Scalars['String']>;
};

export type Accounting__LedgerEntity = {
  __typename?: 'Accounting__LedgerEntity';
  classification?: Maybe<Scalars['String']>;
  id: Scalars['ID'];
  ledgerSyncType?: Maybe<Scalars['String']>;
  name?: Maybe<Scalars['String']>;
};

/** The connection type for Accounting__LedgerEntity. */
export type Accounting__LedgerEntityConnection = {
  __typename?: 'Accounting__LedgerEntityConnection';
  displayColumns: Array<DisplayColumn>;
  /** A list of edges. */
  edges: Array<Accounting__LedgerEntityEdge>;
  /** A list of nodes. */
  nodes: Array<Accounting__LedgerEntity>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
  totalCount: Scalars['Int'];
};


/** The connection type for Accounting__LedgerEntity. */
export type Accounting__LedgerEntityConnectionDisplayColumnsArgs = {
  resource: Scalars['String'];
  viewType: Scalars['String'];
};

/** An edge in a connection. */
export type Accounting__LedgerEntityEdge = {
  __typename?: 'Accounting__LedgerEntityEdge';
  /** A cursor for use in pagination. */
  cursor: Scalars['String'];
  /** The item at the end of the edge. */
  node: Accounting__LedgerEntity;
};

export enum Accounting__LedgerSyncEnum {
  Account = 'account',
  Customer = 'customer',
  Deposit = 'deposit',
  Expense = 'expense',
  LedgerClass = 'ledger_class',
  Payment = 'payment',
  Subsidiary = 'subsidiary',
  Transfer = 'transfer',
  Vendor = 'vendor'
}

/** Autogenerated input type of AddGroupRoles */
export type AddGroupRolesInput = {
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: InputMaybe<Scalars['String']>;
  input: Array<GroupRoleInput>;
};

/** Autogenerated return type of AddGroupRoles. */
export type AddGroupRolesPayload = {
  __typename?: 'AddGroupRolesPayload';
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: Maybe<Scalars['String']>;
  errors: Array<Scalars['String']>;
};

/** Information regarding the additional security settings for a user in an organization */
export type AdditionalSecurity = {
  __typename?: 'AdditionalSecurity';
  /** When set, will require a user to login with MFA. Not applicable to Google Auth and saml user logins. */
  auth0Mfa?: Maybe<Scalars['Boolean']>;
};

export type AdditionalSecurityInput = {
  /** Changes the required auth0 mfa requirement */
  auth0Mfa?: InputMaybe<Scalars['Boolean']>;
};

export type AdditionalSecurityInputError = {
  __typename?: 'AdditionalSecurityInputError';
  actionErrors?: Maybe<Array<ValidationError>>;
  auth0Mfa?: Maybe<Scalars['String']>;
};

export type Address = {
  __typename?: 'Address';
  countryCode?: Maybe<Scalars['String']>;
  full: Scalars['String'];
  id: Scalars['ID'];
  line1?: Maybe<Scalars['String']>;
  line2?: Maybe<Scalars['String']>;
  line3?: Maybe<Scalars['String']>;
  locality?: Maybe<Scalars['String']>;
  postalCode?: Maybe<Scalars['String']>;
  region?: Maybe<Scalars['String']>;
};

export type AddressInput = {
  country?: InputMaybe<Scalars['String']>;
  id?: InputMaybe<Scalars['ID']>;
  line1?: InputMaybe<Scalars['String']>;
  line2?: InputMaybe<Scalars['String']>;
  line3?: InputMaybe<Scalars['String']>;
  locality?: InputMaybe<Scalars['String']>;
  postalCode?: InputMaybe<Scalars['String']>;
  region?: InputMaybe<Scalars['String']>;
};

export type AddressInputError = {
  __typename?: 'AddressInputError';
  actionErrors?: Maybe<Array<ValidationError>>;
  country?: Maybe<Scalars['String']>;
  id?: Maybe<Scalars['String']>;
  line1?: Maybe<Scalars['String']>;
  line2?: Maybe<Scalars['String']>;
  line3?: Maybe<Scalars['String']>;
  locality?: Maybe<Scalars['String']>;
  postalCode?: Maybe<Scalars['String']>;
  region?: Maybe<Scalars['String']>;
};

/** Autogenerated input type of AdminCreateDirectoryOrganization */
export type AdminCreateDirectoryOrganizationInput = {
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: InputMaybe<Scalars['String']>;
  organizationId: Scalars['ID'];
};

/** Autogenerated return type of AdminCreateDirectoryOrganization. */
export type AdminCreateDirectoryOrganizationPayload = {
  __typename?: 'AdminCreateDirectoryOrganizationPayload';
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: Maybe<Scalars['String']>;
  directoryOrganization?: Maybe<DirectoryOrganization>;
  errors: Array<Scalars['String']>;
};

/** Autogenerated input type of AdminDeleteOrganization */
export type AdminDeleteOrganizationInput = {
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: InputMaybe<Scalars['String']>;
  organizationId: Scalars['ID'];
};

/** Autogenerated return type of AdminDeleteOrganization. */
export type AdminDeleteOrganizationPayload = {
  __typename?: 'AdminDeleteOrganizationPayload';
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: Maybe<Scalars['String']>;
  errors: Array<Scalars['String']>;
};

/** Autogenerated input type of AdminOffboardConnection */
export type AdminOffboardConnectionInput = {
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: InputMaybe<Scalars['String']>;
  id: Scalars['ID'];
  organizationId: Scalars['ID'];
};

/** Autogenerated return type of AdminOffboardConnection. */
export type AdminOffboardConnectionPayload = {
  __typename?: 'AdminOffboardConnectionPayload';
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: Maybe<Scalars['String']>;
  errors: Array<Scalars['String']>;
};

/** Autogenerated input type of AdminOffboardOrganization */
export type AdminOffboardOrganizationInput = {
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: InputMaybe<Scalars['String']>;
  organizationId: Scalars['ID'];
};

/** Autogenerated return type of AdminOffboardOrganization. */
export type AdminOffboardOrganizationPayload = {
  __typename?: 'AdminOffboardOrganizationPayload';
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: Maybe<Scalars['String']>;
  errors: Array<Scalars['String']>;
};

export type AdminOrganizationComplianceSetting = {
  __typename?: 'AdminOrganizationComplianceSetting';
  autoFeedbackOnReturns: Scalars['Boolean'];
  maxAutoApproveScore?: Maybe<Decision__ScoreEnum>;
  middeskApiKey?: Maybe<Scalars['String']>;
  minAutoDenyScore?: Maybe<Decision__ScoreEnum>;
  sardineApiKey?: Maybe<Scalars['String']>;
  sardineClientId?: Maybe<Scalars['String']>;
  transactionMonitoringEnabled: Scalars['Boolean'];
  userOnboardingEnabled: Scalars['Boolean'];
};

/** Autogenerated input type of AdminOrganizationUpdateProduct */
export type AdminOrganizationUpdateProductInput = {
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: InputMaybe<Scalars['String']>;
  input: ProductInput;
  organizationId: Scalars['ID'];
};

/** Autogenerated return type of AdminOrganizationUpdateProduct. */
export type AdminOrganizationUpdateProductPayload = {
  __typename?: 'AdminOrganizationUpdateProductPayload';
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: Maybe<Scalars['String']>;
  errors: Array<Scalars['String']>;
  product?: Maybe<Product>;
  serializedErrors?: Maybe<ProductInputError>;
};

/** Autogenerated input type of AdminRefreshRoutingNumberResult */
export type AdminRefreshRoutingNumberResultInput = {
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: InputMaybe<Scalars['String']>;
  id: Scalars['ID'];
  organizationId?: InputMaybe<Scalars['ID']>;
};

/** Autogenerated return type of AdminRefreshRoutingNumberResult. */
export type AdminRefreshRoutingNumberResultPayload = {
  __typename?: 'AdminRefreshRoutingNumberResultPayload';
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: Maybe<Scalars['String']>;
  errors: Array<Scalars['String']>;
  routingNumberResult?: Maybe<RoutingNumberResult>;
};

/** Autogenerated input type of AdminUpdateOrganizationComplianceSetting */
export type AdminUpdateOrganizationComplianceSettingInput = {
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: InputMaybe<Scalars['String']>;
  input: OrganizationComplianceSettingInput;
};

/** Autogenerated return type of AdminUpdateOrganizationComplianceSetting. */
export type AdminUpdateOrganizationComplianceSettingPayload = {
  __typename?: 'AdminUpdateOrganizationComplianceSettingPayload';
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: Maybe<Scalars['String']>;
  errors?: Maybe<Scalars['String']>;
};

/** Autogenerated input type of AdminUpdateOrganizationInternalSettings */
export type AdminUpdateOrganizationInternalSettingsInput = {
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: InputMaybe<Scalars['String']>;
  input: OrganizationInternalSettingsInput;
};

/** Autogenerated return type of AdminUpdateOrganizationInternalSettings. */
export type AdminUpdateOrganizationInternalSettingsPayload = {
  __typename?: 'AdminUpdateOrganizationInternalSettingsPayload';
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: Maybe<Scalars['String']>;
  errors: Array<Scalars['String']>;
};

/** Autogenerated input type of AdminUpsertPartnerMatch */
export type AdminUpsertPartnerMatchInput = {
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: InputMaybe<Scalars['String']>;
  input: PartnerMatchInput;
};

/** Autogenerated return type of AdminUpsertPartnerMatch. */
export type AdminUpsertPartnerMatchPayload = {
  __typename?: 'AdminUpsertPartnerMatchPayload';
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: Maybe<Scalars['String']>;
  errors: Array<Scalars['String']>;
  partnerMatch?: Maybe<PartnerMatch>;
};

/** Autogenerated input type of AdminUpsertPartnerSearch */
export type AdminUpsertPartnerSearchInput = {
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: InputMaybe<Scalars['String']>;
  input: PartnerSearchInput;
};

/** Autogenerated return type of AdminUpsertPartnerSearch. */
export type AdminUpsertPartnerSearchPayload = {
  __typename?: 'AdminUpsertPartnerSearchPayload';
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: Maybe<Scalars['String']>;
  errors: Array<Scalars['String']>;
  partnerSearch?: Maybe<PartnerSearch>;
};

export type AmountDifferenceOption = {
  __typename?: 'AmountDifferenceOption';
  highlightAmountDifferenceField?: Maybe<Scalars['String']>;
};

export type AmountFilterInput = {
  gte?: InputMaybe<Scalars['BigInt']>;
  lte?: InputMaybe<Scalars['BigInt']>;
};

export type Answer = InstanceAbility & {
  __typename?: 'Answer';
  answerValue: Scalars['String'];
  canCreate: Scalars['Boolean'];
  canDestroy: Scalars['Boolean'];
  canEdit: Scalars['Boolean'];
  canFullRead: Scalars['Boolean'];
  canRead: Scalars['Boolean'];
  canReviewAll: Scalars['Boolean'];
  canUpdate: Scalars['Boolean'];
  id: Scalars['ID'];
  partnerMatch?: Maybe<PartnerMatch>;
  questionKey: Scalars['String'];
  questionText: Scalars['String'];
};

export type AnswerInput = {
  answerValue: Scalars['String'];
  id?: InputMaybe<Scalars['ID']>;
  partnerMatchId?: InputMaybe<Scalars['ID']>;
  questionKey: OnboardingAnswer__QuestionKeyEnum;
  questionText: Scalars['String'];
};

export type AppInfo = {
  __typename?: 'AppInfo';
  currentCell?: Maybe<Scalars['String']>;
  stackName?: Maybe<Scalars['String']>;
  version?: Maybe<Scalars['String']>;
};

/** Autogenerated input type of ArchiveFlow */
export type ArchiveFlowInput = {
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: InputMaybe<Scalars['String']>;
  id: Scalars['ID'];
};

/** Autogenerated return type of ArchiveFlow. */
export type ArchiveFlowPayload = {
  __typename?: 'ArchiveFlowPayload';
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: Maybe<Scalars['String']>;
  errors?: Maybe<Array<Scalars['String']>>;
};

export type AssociationListOption = {
  __typename?: 'AssociationListOption';
  associatedEntityLabelField: Scalars['String'];
  /** Describes which object the entity label field belongs to */
  associatedEntityLabelFieldType: DisplayColumnOptions__AssociatedEntityLabelFieldTypeEnum;
  drawerEnabled?: Maybe<Scalars['Boolean']>;
  linkEnabled?: Maybe<Scalars['Boolean']>;
};

export type AssociationOption = {
  __typename?: 'AssociationOption';
  associatedEntityLabelField: Scalars['String'];
  /** Describes which object the entity label field belongs to */
  associatedEntityLabelFieldType: DisplayColumnOptions__AssociatedEntityLabelFieldTypeEnum;
  drawerEnabled?: Maybe<Scalars['Boolean']>;
  linkEnabled?: Maybe<Scalars['Boolean']>;
};

export type AuditRecord = {
  __typename?: 'AuditRecord';
  actorId?: Maybe<Scalars['ID']>;
  actorName?: Maybe<Scalars['String']>;
  actorType?: Maybe<Scalars['String']>;
  data?: Maybe<Scalars['JSON']>;
  entityPath?: Maybe<Scalars['String']>;
  eventAction: Scalars['String'];
  eventEntity: Scalars['String'];
  eventName: Scalars['String'];
  eventTime: Scalars['Date'];
  geoLocation?: Maybe<Scalars['String']>;
  id: Scalars['ID'];
  ipAddress?: Maybe<Scalars['String']>;
  path?: Maybe<Scalars['String']>;
  prettyEvent: Scalars['String'];
  prettyEventName: Scalars['String'];
};

/** The connection type for AuditRecord. */
export type AuditRecordConnection = {
  __typename?: 'AuditRecordConnection';
  displayColumns: Array<DisplayColumn>;
  /** A list of edges. */
  edges: Array<AuditRecordEdge>;
  /** A list of nodes. */
  nodes: Array<AuditRecord>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
  totalCount: Scalars['Int'];
};


/** The connection type for AuditRecord. */
export type AuditRecordConnectionDisplayColumnsArgs = {
  resource: Scalars['String'];
  viewType: Scalars['String'];
};

/** An edge in a connection. */
export type AuditRecordEdge = {
  __typename?: 'AuditRecordEdge';
  /** A cursor for use in pagination. */
  cursor: Scalars['String'];
  /** The item at the end of the edge. */
  node: AuditRecord;
};

export type AuditableJsonOption = {
  __typename?: 'AuditableJSONOption';
  auditableFieldName: Scalars['String'];
};

export type AuditableTextOption = {
  __typename?: 'AuditableTextOption';
  fieldAsDefaultText?: Maybe<Scalars['Boolean']>;
  fullField?: Maybe<Scalars['String']>;
};

export type BalanceReport = InstanceAbility & {
  __typename?: 'BalanceReport';
  accountShort: Scalars['String'];
  asOf: Scalars['DateTime'];
  asOfDate?: Maybe<Scalars['Date']>;
  asOfTime?: Maybe<Scalars['DateTime']>;
  availableAmount?: Maybe<Scalars['BigInt']>;
  balanceReportType: Scalars['String'];
  canCreate: Scalars['Boolean'];
  canDestroy: Scalars['Boolean'];
  canEdit: Scalars['Boolean'];
  canFullRead: Scalars['Boolean'];
  canRead: Scalars['Boolean'];
  canReviewAll: Scalars['Boolean'];
  canUpdate: Scalars['Boolean'];
  createdAt: Scalars['DateTime'];
  currency?: Maybe<Scalars['String']>;
  id: Scalars['ID'];
  internalAccount: InternalAccount;
  internalAccountId: Scalars['String'];
  ledgerAmount?: Maybe<Scalars['BigInt']>;
  ledgerCurrency?: Maybe<Scalars['String']>;
  liveMode: Scalars['Boolean'];
  organizationId: Scalars['String'];
  prettyAvailableAmount?: Maybe<Scalars['String']>;
  prettyLedgerAmount?: Maybe<Scalars['String']>;
  updatedAt: Scalars['DateTime'];
};

/** The connection type for BalanceReport. */
export type BalanceReportConnection = {
  __typename?: 'BalanceReportConnection';
  displayColumns: Array<DisplayColumn>;
  /** A list of edges. */
  edges: Array<BalanceReportEdge>;
  /** A list of nodes. */
  nodes: Array<BalanceReport>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
  totalCount: Scalars['Int'];
};


/** The connection type for BalanceReport. */
export type BalanceReportConnectionDisplayColumnsArgs = {
  resource: Scalars['String'];
  viewType: Scalars['String'];
};

/** An edge in a connection. */
export type BalanceReportEdge = {
  __typename?: 'BalanceReportEdge';
  /** A cursor for use in pagination. */
  cursor: Scalars['String'];
  /** The item at the end of the edge. */
  node: BalanceReport;
};

export enum BalanceReportTypeEnum {
  Intraday = 'intraday',
  Other = 'other',
  PreviousDay = 'previous_day',
  RealTime = 'real_time'
}

export type BalancesFeedConnectionCurrency = PaymentMetrics & {
  __typename?: 'BalancesFeedConnectionCurrency';
  activeEndpointLabels: Array<Scalars['String']>;
  availableAmount: Scalars['Float'];
  bestName: Scalars['String'];
  childrenCount: Scalars['Int'];
  currency: Scalars['String'];
  discardedAt?: Maybe<Scalars['DateTime']>;
  entity?: Maybe<Scalars['String']>;
  expectedCashFlowMetric: Array<CashFlow>;
  extra?: Maybe<Scalars['JSON']>;
  groupId: Scalars['String'];
  groupedReconciliationMetrics: Array<ReconciliationGroup>;
  historicalCashFlowMetric: Array<HistoricalCashFlow>;
  id: Scalars['ID'];
  inactiveEndpointLabels: Array<Scalars['String']>;
  internalAccounts: Array<InternalAccount>;
  ledgerAmount: Scalars['Float'];
  liveMode: Scalars['Boolean'];
  name?: Maybe<Scalars['String']>;
  prettyAvailableAmount?: Maybe<Scalars['String']>;
  prettyChildrenCount: Scalars['String'];
  prettyExpectedInflows?: Maybe<Scalars['String']>;
  prettyExpectedOutflows?: Maybe<Scalars['String']>;
  prettyLedgerAmount?: Maybe<Scalars['String']>;
  prettyPercentReconciledByVolume?: Maybe<Scalars['String']>;
  prettyPercentUnreconciledByCount?: Maybe<Scalars['String']>;
  prettyPriorDayInflows?: Maybe<Scalars['String']>;
  prettyPriorDayOutflows?: Maybe<Scalars['String']>;
  reconciliationMetric: ReconciliationMetric;
  updatedAt?: Maybe<Scalars['DateTime']>;
  vendor?: Maybe<Vendor>;
  vendorCustomerId?: Maybe<Scalars['String']>;
  vendorCustomerIdRequired: Scalars['Boolean'];
};


export type BalancesFeedConnectionCurrencyGroupedReconciliationMetricsArgs = {
  dateRange?: InputMaybe<DateTimeFilterInput>;
  entityIds?: InputMaybe<Array<Scalars['String']>>;
  entityType: Scalars['String'];
};


export type BalancesFeedConnectionCurrencyHistoricalCashFlowMetricArgs = {
  dateRange?: InputMaybe<DateTimeFilterInput>;
};


export type BalancesFeedConnectionCurrencyPrettyPercentReconciledByVolumeArgs = {
  dateRange?: InputMaybe<DateTimeFilterInput>;
};


export type BalancesFeedConnectionCurrencyPrettyPercentUnreconciledByCountArgs = {
  dateRange?: InputMaybe<DateTimeFilterInput>;
};


export type BalancesFeedConnectionCurrencyReconciliationMetricArgs = {
  dateRange?: InputMaybe<DateTimeFilterInput>;
};

/** The connection type for BalancesFeedConnectionCurrency. */
export type BalancesFeedConnectionCurrencyConnection = {
  __typename?: 'BalancesFeedConnectionCurrencyConnection';
  displayColumns: Array<DisplayColumn>;
  /** A list of edges. */
  edges: Array<BalancesFeedConnectionCurrencyEdge>;
  /** A list of nodes. */
  nodes: Array<BalancesFeedConnectionCurrency>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
  totalCount: Scalars['Int'];
};


/** The connection type for BalancesFeedConnectionCurrency. */
export type BalancesFeedConnectionCurrencyConnectionDisplayColumnsArgs = {
  resource: Scalars['String'];
  viewType: Scalars['String'];
};

/** An edge in a connection. */
export type BalancesFeedConnectionCurrencyEdge = {
  __typename?: 'BalancesFeedConnectionCurrencyEdge';
  /** A cursor for use in pagination. */
  cursor: Scalars['String'];
  /** The item at the end of the edge. */
  node: BalancesFeedConnectionCurrency;
};

export type BalancesFeedCurrencyTotal = PaymentMetrics & {
  __typename?: 'BalancesFeedCurrencyTotal';
  availableAmount?: Maybe<Scalars['Int']>;
  currency: Scalars['String'];
  expectedCashFlowMetric: Array<CashFlow>;
  groupedReconciliationMetrics: Array<ReconciliationGroup>;
  historicalCashFlowMetric: Array<HistoricalCashFlow>;
  internalAccountIds?: Maybe<Array<Scalars['String']>>;
  ledgerAmount?: Maybe<Scalars['Int']>;
  prettyAvailableAmount?: Maybe<Scalars['String']>;
  prettyExpectedInflows?: Maybe<Scalars['String']>;
  prettyExpectedOutflows?: Maybe<Scalars['String']>;
  prettyLedgerAmount?: Maybe<Scalars['String']>;
  prettyPercentReconciledByVolume?: Maybe<Scalars['String']>;
  prettyPercentUnreconciledByCount?: Maybe<Scalars['String']>;
  prettyPriorDayInflows?: Maybe<Scalars['String']>;
  prettyPriorDayOutflows?: Maybe<Scalars['String']>;
  reconciliationMetric: ReconciliationMetric;
};


export type BalancesFeedCurrencyTotalGroupedReconciliationMetricsArgs = {
  dateRange?: InputMaybe<DateTimeFilterInput>;
  entityIds?: InputMaybe<Array<Scalars['String']>>;
  entityType: Scalars['String'];
};


export type BalancesFeedCurrencyTotalHistoricalCashFlowMetricArgs = {
  dateRange?: InputMaybe<DateTimeFilterInput>;
};


export type BalancesFeedCurrencyTotalPrettyPercentReconciledByVolumeArgs = {
  dateRange?: InputMaybe<DateTimeFilterInput>;
};


export type BalancesFeedCurrencyTotalPrettyPercentUnreconciledByCountArgs = {
  dateRange?: InputMaybe<DateTimeFilterInput>;
};


export type BalancesFeedCurrencyTotalReconciliationMetricArgs = {
  dateRange?: InputMaybe<DateTimeFilterInput>;
};

/** The connection type for BalancesFeedCurrencyTotal. */
export type BalancesFeedCurrencyTotalConnection = {
  __typename?: 'BalancesFeedCurrencyTotalConnection';
  displayColumns: Array<DisplayColumn>;
  /** A list of edges. */
  edges: Array<BalancesFeedCurrencyTotalEdge>;
  /** A list of nodes. */
  nodes: Array<BalancesFeedCurrencyTotal>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
  totalCount: Scalars['Int'];
};


/** The connection type for BalancesFeedCurrencyTotal. */
export type BalancesFeedCurrencyTotalConnectionDisplayColumnsArgs = {
  resource: Scalars['String'];
  viewType: Scalars['String'];
};

/** An edge in a connection. */
export type BalancesFeedCurrencyTotalEdge = {
  __typename?: 'BalancesFeedCurrencyTotalEdge';
  /** A cursor for use in pagination. */
  cursor: Scalars['String'];
  /** The item at the end of the edge. */
  node: BalancesFeedCurrencyTotal;
};

export type BankingHolidays = {
  __typename?: 'BankingHolidays';
  vendorName: Scalars['String'];
  vendorTime: Scalars['DateTime'];
};

export type BatchSubtotal = {
  __typename?: 'BatchSubtotal';
  amount: Scalars['String'];
  count: Scalars['Int'];
  currency: Scalars['String'];
  direction: Scalars['String'];
};

export enum BatchTypeEnum {
  /** A payment order batch */
  PaymentOrderBatch = 'payment_order_batch',
  /** A return batch */
  ReturnReport = 'return_report',
  /** A reversal batch */
  ReversalBatch = 'reversal_batch'
}

export enum BeneficialOwnersVendorCheckEnum {
  Email = 'email',
  Phone = 'phone',
  TaxIdVerification = 'tax_id_verification'
}

export type BillingData = {
  __typename?: 'BillingData';
  billingSettings?: Maybe<CardDetails>;
  canViewBillingUsage: Scalars['Boolean'];
  ordwaySubscriptionSettings?: Maybe<PlanDetails>;
};

export type BillingInvoice = {
  __typename?: 'BillingInvoice';
  amount: Scalars['String'];
  date: Scalars['String'];
  id: Scalars['ID'];
  pdfUrl: Scalars['String'];
};

export enum BillingMetricNameEnum {
  ApiInitiatedReconciledPaymentCount = 'api_initiated_reconciled_payment_count',
  ApiInitiatedReconciledPaymentVolume = 'api_initiated_reconciled_payment_volume',
  CappedReconciledPaymentVolumeCharge = 'capped_reconciled_payment_volume_charge',
  CappedWithFeeReconciledPaymentVolumeCharge = 'capped_with_fee_reconciled_payment_volume_charge',
  DeviceAndBehaviorCheckCount = 'device_and_behavior_check_count',
  KybIdentityCheckCount = 'kyb_identity_check_count',
  KycBasicIdentityCheckCount = 'kyc_basic_identity_check_count',
  KycBeneficialOwnersBasicIdentityCheckCount = 'kyc_beneficial_owners_basic_identity_check_count',
  KycBeneficialOwnersTaxVerificationCheckCount = 'kyc_beneficial_owners_tax_verification_check_count',
  KycSanctionsPepAdverseMediaCheckCount = 'kyc_sanctions_pep_adverse_media_check_count',
  KycTaxVerificationCheckCount = 'kyc_tax_verification_check_count',
  LobCheckCount = 'lob_check_count',
  ReconciledPaymentCount = 'reconciled_payment_count',
  ReconciledPaymentVolume = 'reconciled_payment_volume',
  ReconciledVirtualAccountTransactionCount = 'reconciled_virtual_account_transaction_count',
  ReconciledVirtualAccountTransactionVolume = 'reconciled_virtual_account_transaction_volume',
  SardineKycVerificationCount = 'sardine_kyc_verification_count',
  SardineTransactionMonitoringVerificationCount = 'sardine_transaction_monitoring_verification_count',
  Tiered_20CappedReconciledPaymentVolumeCharge = 'tiered_20_capped_reconciled_payment_volume_charge',
  Tiered_25CappedReconciledPaymentVolumeCharge = 'tiered_25_capped_reconciled_payment_volume_charge',
  Tiered_25CappedWithFeeReconciledPaymentVolumeCharge = 'tiered_25_capped_with_fee_reconciled_payment_volume_charge',
  TransactionMonitoringBankRiskCheckCount = 'transaction_monitoring_bank_risk_check_count',
  UserOnboardingBankRiskCheckCount = 'user_onboarding_bank_risk_check_count'
}

export type BillingUser = {
  __typename?: 'BillingUser';
  email: Scalars['String'];
  name?: Maybe<Scalars['String']>;
  path?: Maybe<Scalars['String']>;
};

export enum Billing__NetworkEnum {
  Amex = 'AMEX',
  Disc = 'DISC',
  Mc = 'MC',
  Visa = 'VISA'
}

export type BlockAllowEntity = {
  __typename?: 'BlockAllowEntity';
  clientId: Scalars['String'];
  expiry: Scalars['Date'];
  id: Scalars['ID'];
  reason: BlockAllowEntityReasonsEnum;
  scope: Scalars['String'];
  type: BlockAllowEntityTypesEnum;
  value: Scalars['String'];
};

export enum BlockAllowEntityActionsEnum {
  Allow = 'allow',
  Block = 'block'
}

export type BlockAllowEntityInput = {
  action: BlockAllowEntityActionsEnum;
  entityType: BlockAllowEntityTypesEnum;
  expiry: Scalars['DateTime'];
  reason?: InputMaybe<BlockAllowEntityReasonsEnum>;
  value: Scalars['String'];
};

export enum BlockAllowEntityReasonsEnum {
  Api = 'api',
  Dashboard = 'dashboard',
  FraudFeedback = 'fraud_feedback',
  ManualReview = 'manual_review'
}

export enum BlockAllowEntityTypesEnum {
  BankAccount = 'bank_account',
  BeneficialOwner = 'beneficial_owner',
  DeviceId = 'device_id',
  Email = 'email',
  Ip = 'ip',
  Phone = 'phone',
  TaxId = 'tax_id',
  UserId = 'user_id'
}

/** Autogenerated input type of BulkCreateAccountACHSettings */
export type BulkCreateAccountAchSettingsInput = {
  accountAchSettings: Array<ConnectionBulkImportAccountAchSettingInput>;
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: InputMaybe<Scalars['String']>;
  connectionId: Scalars['ID'];
  flatfileSheetId: Scalars['String'];
  flatfileSpaceId: Scalars['String'];
};

/** Autogenerated return type of BulkCreateAccountACHSettings. */
export type BulkCreateAccountAchSettingsPayload = {
  __typename?: 'BulkCreateAccountACHSettingsPayload';
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: Maybe<Scalars['String']>;
  connectionBulkImport?: Maybe<ConnectionBulkImport>;
  errors: Array<Scalars['String']>;
};

/** Autogenerated input type of BulkCreateAccountCapabilities */
export type BulkCreateAccountCapabilitiesInput = {
  accountCapabilities: Array<ConnectionBulkImportAccountCapabilityInput>;
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: InputMaybe<Scalars['String']>;
  connectionId: Scalars['ID'];
  flatfileSheetId: Scalars['String'];
  flatfileSpaceId: Scalars['String'];
};

/** Autogenerated return type of BulkCreateAccountCapabilities. */
export type BulkCreateAccountCapabilitiesPayload = {
  __typename?: 'BulkCreateAccountCapabilitiesPayload';
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: Maybe<Scalars['String']>;
  connectionBulkImport?: Maybe<ConnectionBulkImport>;
  errors: Array<Scalars['String']>;
};

/** Autogenerated input type of BulkCreateCounterparties */
export type BulkCreateCounterpartiesInput = {
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: InputMaybe<Scalars['String']>;
  counterparties: Array<CounterpartyBulkInput>;
  flatfileSheetId: Scalars['String'];
  flatfileSpaceId: Scalars['String'];
};

/** Autogenerated return type of BulkCreateCounterparties. */
export type BulkCreateCounterpartiesPayload = {
  __typename?: 'BulkCreateCounterpartiesPayload';
  bulkImportId?: Maybe<Scalars['String']>;
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: Maybe<Scalars['String']>;
};

/** Autogenerated input type of BulkCreateExpectedPayments */
export type BulkCreateExpectedPaymentsInput = {
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: InputMaybe<Scalars['String']>;
  expectedPayments: Array<ExpectedPaymentBulkInput>;
  flatfileSheetId: Scalars['String'];
  flatfileSpaceId: Scalars['String'];
};

/** Autogenerated return type of BulkCreateExpectedPayments. */
export type BulkCreateExpectedPaymentsPayload = {
  __typename?: 'BulkCreateExpectedPaymentsPayload';
  bulkImportId?: Maybe<Scalars['String']>;
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: Maybe<Scalars['String']>;
};

/** Autogenerated input type of BulkCreateInternalAccounts */
export type BulkCreateInternalAccountsInput = {
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: InputMaybe<Scalars['String']>;
  connectionId: Scalars['ID'];
  flatfileSheetId: Scalars['String'];
  flatfileSpaceId: Scalars['String'];
  internalAccounts: Array<ConnectionBulkImportInternalAccountInput>;
};

/** Autogenerated return type of BulkCreateInternalAccounts. */
export type BulkCreateInternalAccountsPayload = {
  __typename?: 'BulkCreateInternalAccountsPayload';
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: Maybe<Scalars['String']>;
  connectionBulkImport?: Maybe<ConnectionBulkImport>;
  errors: Array<Scalars['String']>;
};

/** Autogenerated input type of BulkCreateInvoices */
export type BulkCreateInvoicesInput = {
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: InputMaybe<Scalars['String']>;
  flatfileSheetId: Scalars['String'];
  flatfileSpaceId: Scalars['String'];
  invoices: Array<InvoiceBulkImportInput>;
};

/** Autogenerated return type of BulkCreateInvoices. */
export type BulkCreateInvoicesPayload = {
  __typename?: 'BulkCreateInvoicesPayload';
  bulkImportId?: Maybe<Scalars['String']>;
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: Maybe<Scalars['String']>;
};

/** Autogenerated input type of BulkCreatePaymentOrders */
export type BulkCreatePaymentOrdersInput = {
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: InputMaybe<Scalars['String']>;
  flatfileSheetId: Scalars['String'];
  flatfileSpaceId: Scalars['String'];
  paymentOrders: Array<PaymentOrderBulkInput>;
};

/** Autogenerated return type of BulkCreatePaymentOrders. */
export type BulkCreatePaymentOrdersPayload = {
  __typename?: 'BulkCreatePaymentOrdersPayload';
  bulkImportId?: Maybe<Scalars['String']>;
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: Maybe<Scalars['String']>;
};

export type BulkError = {
  __typename?: 'BulkError';
  createdAt: Scalars['Date'];
  id: Scalars['ID'];
  path?: Maybe<Scalars['String']>;
  requestErrors: Scalars['JSON'];
};

export type BulkImport = {
  __typename?: 'BulkImport';
  createdAt: Scalars['Date'];
  fileUrl?: Maybe<Scalars['String']>;
  filename?: Maybe<Scalars['String']>;
  flatfileSheetId: Scalars['String'];
  flatfileSpaceId: Scalars['String'];
  id: Scalars['ID'];
  liveMode: Scalars['Boolean'];
  path: Scalars['String'];
  prettyResourceType: Scalars['String'];
  prettyStatus: Scalars['String'];
  resourceCount: Scalars['Int'];
  resourceType: Scalars['String'];
  user: User;
  userId?: Maybe<Scalars['ID']>;
  visibleResourceCount: Scalars['Int'];
};

/** The connection type for BulkImport. */
export type BulkImportConnection = {
  __typename?: 'BulkImportConnection';
  displayColumns: Array<DisplayColumn>;
  /** A list of edges. */
  edges: Array<BulkImportEdge>;
  /** A list of nodes. */
  nodes: Array<BulkImport>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
  totalCount: Scalars['Int'];
};


/** The connection type for BulkImport. */
export type BulkImportConnectionDisplayColumnsArgs = {
  resource: Scalars['String'];
  viewType: Scalars['String'];
};

/** An edge in a connection. */
export type BulkImportEdge = {
  __typename?: 'BulkImportEdge';
  /** A cursor for use in pagination. */
  cursor: Scalars['String'];
  /** The item at the end of the edge. */
  node: BulkImport;
};

export type BulkImportEntity = Counterparty | ExpectedPayment | Invoice | PaymentOrder;

/** The connection type for BulkImportEntity. */
export type BulkImportEntityConnection = {
  __typename?: 'BulkImportEntityConnection';
  displayColumns: Array<DisplayColumn>;
  /** A list of edges. */
  edges: Array<BulkImportEntityEdge>;
  /** A list of nodes. */
  nodes: Array<BulkImportEntity>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
  totalCount: Scalars['Int'];
};


/** The connection type for BulkImportEntity. */
export type BulkImportEntityConnectionDisplayColumnsArgs = {
  resource: Scalars['String'];
  viewType: Scalars['String'];
};

/** An edge in a connection. */
export type BulkImportEntityEdge = {
  __typename?: 'BulkImportEntityEdge';
  /** A cursor for use in pagination. */
  cursor: Scalars['String'];
  /** The item at the end of the edge. */
  node: BulkImportEntity;
};

export enum BulkImport__StatusEnum {
  Completed = 'completed',
  Failed = 'failed',
  Processing = 'processing'
}

/** Autogenerated input type of BulkManuallyReconcileExpectedPayments */
export type BulkManuallyReconcileExpectedPaymentsInput = {
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: InputMaybe<Scalars['String']>;
  expectedPaymentsFilters?: InputMaybe<FindExpectedPaymentsInput>;
  manyReconcilableEntitiesCount: Scalars['Int'];
  reconcilableEntityFiltersType: ReconciliationRuleObjectEnum;
  singleReconcilableEntityId: Scalars['ID'];
  singleReconcilableEntityType: ReconciliationRuleObjectEnum;
  transactionsFilters?: InputMaybe<FindTransactionsInput>;
};

/** Autogenerated return type of BulkManuallyReconcileExpectedPayments. */
export type BulkManuallyReconcileExpectedPaymentsPayload = {
  __typename?: 'BulkManuallyReconcileExpectedPaymentsPayload';
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: Maybe<Scalars['String']>;
  errors: Array<Scalars['String']>;
};

/** Autogenerated input type of BulkRefreshCustomEmailDomainVerificationStatus */
export type BulkRefreshCustomEmailDomainVerificationStatusInput = {
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: InputMaybe<Scalars['String']>;
};

/** Autogenerated return type of BulkRefreshCustomEmailDomainVerificationStatus. */
export type BulkRefreshCustomEmailDomainVerificationStatusPayload = {
  __typename?: 'BulkRefreshCustomEmailDomainVerificationStatusPayload';
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: Maybe<Scalars['String']>;
  customEmailDomains?: Maybe<Array<CustomEmailDomain>>;
  errors: Array<Scalars['String']>;
};

export type BulkRequest = {
  __typename?: 'BulkRequest';
  actionType: BulkRequestActionEnum;
  createdAt: Scalars['DateTime'];
  failedResultCount: Scalars['Int'];
  id: Scalars['ID'];
  metadata: Scalars['JSON'];
  path?: Maybe<Scalars['String']>;
  prettyActionType: Scalars['String'];
  prettyResourceType: Scalars['String'];
  prettyStatus: Scalars['String'];
  resourceType: BulkRequestResourceEnum;
  status: BulkRequestStatusEnum;
  successResultCount: Scalars['Int'];
  totalResourceCount: Scalars['Int'];
  updatedAt: Scalars['DateTime'];
};

export enum BulkRequestActionEnum {
  Create = 'create',
  Update = 'update'
}

/** The connection type for BulkRequest. */
export type BulkRequestConnection = {
  __typename?: 'BulkRequestConnection';
  displayColumns: Array<DisplayColumn>;
  /** A list of edges. */
  edges: Array<BulkRequestEdge>;
  /** A list of nodes. */
  nodes: Array<BulkRequest>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
  totalCount: Scalars['Int'];
};


/** The connection type for BulkRequest. */
export type BulkRequestConnectionDisplayColumnsArgs = {
  resource: Scalars['String'];
  viewType: Scalars['String'];
};

/** An edge in a connection. */
export type BulkRequestEdge = {
  __typename?: 'BulkRequestEdge';
  /** A cursor for use in pagination. */
  cursor: Scalars['String'];
  /** The item at the end of the edge. */
  node: BulkRequest;
};

export type BulkRequestPayloadUrl = {
  __typename?: 'BulkRequestPayloadUrl';
  requestPayloadUrl?: Maybe<Scalars['String']>;
};

export enum BulkRequestResourceEnum {
  ExpectedPayment = 'ExpectedPayment',
  LedgerTransaction = 'LedgerTransaction',
  PaymentOrder = 'PaymentOrder',
  Transaction = 'Transaction'
}

export enum BulkRequestStatusEnum {
  Completed = 'completed',
  Pending = 'pending',
  Processing = 'processing'
}

export type BulkRequester = BulkRequest | DataIngestionBulkImportType;

export type BulkResult = {
  __typename?: 'BulkResult';
  bulkRequester: BulkRequester;
  bulkResultableId?: Maybe<Scalars['ID']>;
  bulkResultablePath?: Maybe<Scalars['String']>;
  bulkResultableType?: Maybe<BulkResultableEnum>;
  createdAt: Scalars['DateTime'];
  id: Scalars['ID'];
  path?: Maybe<Scalars['String']>;
  prettyResultableType: Scalars['String'];
  prettyStatus: Scalars['String'];
  requestParams?: Maybe<Scalars['JSON']>;
  status: BulkResultStatusEnum;
  updatedAt: Scalars['DateTime'];
};

/** The connection type for BulkResult. */
export type BulkResultConnection = {
  __typename?: 'BulkResultConnection';
  displayColumns: Array<DisplayColumn>;
  /** A list of edges. */
  edges: Array<BulkResultEdge>;
  /** A list of nodes. */
  nodes: Array<BulkResult>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
  totalCount: Scalars['Int'];
};


/** The connection type for BulkResult. */
export type BulkResultConnectionDisplayColumnsArgs = {
  resource: Scalars['String'];
  viewType: Scalars['String'];
};

/** An edge in a connection. */
export type BulkResultEdge = {
  __typename?: 'BulkResultEdge';
  /** A cursor for use in pagination. */
  cursor: Scalars['String'];
  /** The item at the end of the edge. */
  node: BulkResult;
};

export enum BulkResultStatusEnum {
  Failed = 'failed',
  Pending = 'pending',
  Successful = 'successful'
}

export enum BulkResultableEnum {
  BulkError = 'BulkError',
  ExpectedPayment = 'ExpectedPayment',
  LedgerTransaction = 'LedgerTransaction',
  PaymentOrder = 'PaymentOrder',
  Transaction = 'Transaction'
}

/** Autogenerated input type of BulkReviewPaymentOrders */
export type BulkReviewPaymentOrdersInput = {
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: InputMaybe<Scalars['String']>;
  filters: ReviewPaymentOrdersFilterInput;
  paymentOrdersCount: Scalars['Int'];
  reviewAction: ReviewActionEnum;
};

/** Autogenerated return type of BulkReviewPaymentOrders. */
export type BulkReviewPaymentOrdersPayload = {
  __typename?: 'BulkReviewPaymentOrdersPayload';
  allSucceeded: Scalars['Boolean'];
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: Maybe<Scalars['String']>;
  errors: Array<Scalars['String']>;
};

/** Autogenerated input type of BulkReviewReviewables */
export type BulkReviewReviewablesInput = {
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: InputMaybe<Scalars['String']>;
  expectedReviewablesCount: Scalars['Int'];
  filters: ReviewReviewablesFilterInput;
  reviewAction: ReviewActionEnum;
  reviewableType: RuleResourceTypeEnum;
};

/** Autogenerated return type of BulkReviewReviewables. */
export type BulkReviewReviewablesPayload = {
  __typename?: 'BulkReviewReviewablesPayload';
  allSucceeded: Scalars['Boolean'];
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: Maybe<Scalars['String']>;
  errors: Array<Scalars['String']>;
};

/** Autogenerated input type of BulkValidateAccountACHSettings */
export type BulkValidateAccountAchSettingsInput = {
  accountAchSettings: Array<ConnectionBulkImportAccountAchSettingInput>;
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: InputMaybe<Scalars['String']>;
  connectionId: Scalars['ID'];
};

/** Autogenerated return type of BulkValidateAccountACHSettings. */
export type BulkValidateAccountAchSettingsPayload = {
  __typename?: 'BulkValidateAccountACHSettingsPayload';
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: Maybe<Scalars['String']>;
  recordErrors?: Maybe<Array<BulkValidationError>>;
};

/** Autogenerated input type of BulkValidateAccountCapabilities */
export type BulkValidateAccountCapabilitiesInput = {
  accountCapabilities: Array<ConnectionBulkImportAccountCapabilityInput>;
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: InputMaybe<Scalars['String']>;
  connectionId: Scalars['ID'];
};

/** Autogenerated return type of BulkValidateAccountCapabilities. */
export type BulkValidateAccountCapabilitiesPayload = {
  __typename?: 'BulkValidateAccountCapabilitiesPayload';
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: Maybe<Scalars['String']>;
  recordErrors?: Maybe<Array<BulkValidationError>>;
};

/** Autogenerated input type of BulkValidateCounterparties */
export type BulkValidateCounterpartiesInput = {
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: InputMaybe<Scalars['String']>;
  counterparties: Array<CounterpartyBulkInput>;
};

/** Autogenerated return type of BulkValidateCounterparties. */
export type BulkValidateCounterpartiesPayload = {
  __typename?: 'BulkValidateCounterpartiesPayload';
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: Maybe<Scalars['String']>;
  recordErrors?: Maybe<Array<BulkValidationError>>;
};

/** Autogenerated input type of BulkValidateExpectedPayments */
export type BulkValidateExpectedPaymentsInput = {
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: InputMaybe<Scalars['String']>;
  expectedPayments: Array<ExpectedPaymentBulkInput>;
};

/** Autogenerated return type of BulkValidateExpectedPayments. */
export type BulkValidateExpectedPaymentsPayload = {
  __typename?: 'BulkValidateExpectedPaymentsPayload';
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: Maybe<Scalars['String']>;
  recordErrors?: Maybe<Array<BulkValidationError>>;
};

/** Autogenerated input type of BulkValidateInternalAccounts */
export type BulkValidateInternalAccountsInput = {
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: InputMaybe<Scalars['String']>;
  connectionId: Scalars['ID'];
  internalAccounts: Array<ConnectionBulkImportInternalAccountInput>;
};

/** Autogenerated return type of BulkValidateInternalAccounts. */
export type BulkValidateInternalAccountsPayload = {
  __typename?: 'BulkValidateInternalAccountsPayload';
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: Maybe<Scalars['String']>;
  recordErrors?: Maybe<Array<BulkValidationError>>;
};

/** Autogenerated input type of BulkValidateInvoiceImport */
export type BulkValidateInvoiceImportInput = {
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: InputMaybe<Scalars['String']>;
  invoiceLineItemRows: Array<InvoiceBulkImportInput>;
};

/** Autogenerated return type of BulkValidateInvoiceImport. */
export type BulkValidateInvoiceImportPayload = {
  __typename?: 'BulkValidateInvoiceImportPayload';
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: Maybe<Scalars['String']>;
  recordErrors?: Maybe<Array<BulkValidationError>>;
};

/** Autogenerated input type of BulkValidatePaymentOrders */
export type BulkValidatePaymentOrdersInput = {
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: InputMaybe<Scalars['String']>;
  paymentOrders: Array<PaymentOrderBulkInput>;
};

/** Autogenerated return type of BulkValidatePaymentOrders. */
export type BulkValidatePaymentOrdersPayload = {
  __typename?: 'BulkValidatePaymentOrdersPayload';
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: Maybe<Scalars['String']>;
  recordErrors?: Maybe<Array<BulkValidationError>>;
};

export type BulkValidationError = {
  __typename?: 'BulkValidationError';
  errors: Array<ValidationError>;
  recordIndex: Scalars['Int'];
};

export type CpaCode = {
  __typename?: 'CPACode';
  code: Scalars['String'];
  description: Scalars['String'];
};

export type CsvInput = {
  headers: Array<Scalars['String']>;
  rows: Array<Array<Scalars['String']>>;
};

/** Autogenerated input type of CalculateReconciliationRuleImpact */
export type CalculateReconciliationRuleImpactInput = {
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: InputMaybe<Scalars['String']>;
  filters: Scalars['JSON'];
};

/** Autogenerated return type of CalculateReconciliationRuleImpact. */
export type CalculateReconciliationRuleImpactPayload = {
  __typename?: 'CalculateReconciliationRuleImpactPayload';
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: Maybe<Scalars['String']>;
  errors: Array<Scalars['String']>;
  expectedPaymentSample: Array<ExpectedPayment>;
  expectedPaymentTotalCount: Scalars['Int'];
  totalUnreconciledExpectedPaymentCount: Scalars['Int'];
  totalUnreconciledTransactionCount: Scalars['Int'];
  transactionSample: Array<any>;
  transactionTotalCount: Scalars['Int'];
};

export type CanRequestQuote = {
  __typename?: 'CanRequestQuote';
  foreignExchangePaymentSupport: Scalars['Boolean'];
};

export type CanUserAddDecisionFeedback = {
  __typename?: 'CanUserAddDecisionFeedback';
  canAdd: Scalars['Boolean'];
};

/** Autogenerated input type of CancelReconciliationRuleEditingSession */
export type CancelReconciliationRuleEditingSessionInput = {
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: InputMaybe<Scalars['String']>;
  editingSessionId?: InputMaybe<Scalars['ID']>;
};

/** Autogenerated return type of CancelReconciliationRuleEditingSession. */
export type CancelReconciliationRuleEditingSessionPayload = {
  __typename?: 'CancelReconciliationRuleEditingSessionPayload';
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: Maybe<Scalars['String']>;
  editingSessionId?: Maybe<Scalars['ID']>;
  errors: Array<Scalars['String']>;
};

/** Autogenerated input type of CancelReconciliationRulePreview */
export type CancelReconciliationRulePreviewInput = {
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: InputMaybe<Scalars['String']>;
  rulePreviewId?: InputMaybe<Scalars['ID']>;
};

/** Autogenerated return type of CancelReconciliationRulePreview. */
export type CancelReconciliationRulePreviewPayload = {
  __typename?: 'CancelReconciliationRulePreviewPayload';
  /** A unique identifier for the client performing the mutation. */
  clientMutationId?: Maybe<Scalars['String']>;
  errors: Array<Scalars['String']>;
};

export type CardDetails = {
  __typename?: 'CardDetails';
  expiry?: Maybe<Scalars['String']>;
  last4?: Maybe<Scalars['String']>;
  network?: Maybe<Billing__NetworkEnum>;
};

export type Case = InstanceAbility & {
  __typename?: 'Case';
  canCreate: Scalars['Boolean'];
  canDestroy: Scalars['Boolean'];
  canEdit: Scalars['Boolean'];
  canFullRead: Scalars['Boolean'];
  canRead: Scalars['Boolean'];
  canReviewAll: Scalars['Boolean'];
  canUpdate: Scalars['Boolean'];
  caseable?: Maybe<Decision>;
  caseableId: Scalars['ID'];
  caseableType: Scalars['String'];
  createdAt: Scalars['Date'];
  id: Scalars['ID'];
  metadata: Scalars['JSON'];
  path: Scalars['String'];
  reason?: Maybe<CaseReasonEnum>;
  reviewers: Array<Reviewer>;
  status: Case__StatusEnum;
  updatedAt: Scalars['Date'];
};

/** The connection type for Case. */
export type CaseConnection = {
  __typename?: 'CaseConnection';
  displayColumns: Array<DisplayColumn>;
  /** A list of edges. */
  edges: Array<CaseEdge>;
  /** A list of nodes. */
  nodes: Array<Case>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
  totalCount: Scalars['Int'];
};


/** The connection type for Case. */
export type CaseConnectionDisplayColumnsArgs = {
  resource: Scalars['String'];
  viewType: Scalars['String'];
};

/** An edge in a connection. */
export type CaseEdge = {
  __typename?: 'CaseEdge';
  /** A cursor for use in pagination. */
  cursor: Scalars['String'];
  /** The item at the end of the edge. */
  node: Case;
};

export enum CaseReasonEnum {
  DecisionCancelled = 'decision_cancelled',
  ResolvedByReviewers = 'resolved_by_reviewers',
  TinRetried = 'tin_retried'
}

export type CaseReviewInput = {
  comment?: InputMaybe<Scalars['String']>;
  id: Scalars['ID'];
  reviewAction: ReviewActionEnum;
};

export enum Case__StatusEnum {
  Opened = 'opened',
  Resolved = 'resolved'
}

export type CashBalanceTotal = {
  __typename?: 'CashBalanceTotal';
  currentBalance?: Maybe<Array<CurrencyBalanceTotal>>;
  expectedBalance?: Maybe<Array<CurrencyBalanceTotal>>;
  updatedAt?: Maybe<Scalars['DateTime']>;
};

export type CategorizationMetadataInput = {
  adminAccess?: InputMaybe<Scalars['Boolean']>;
  categorizationMetadataValuesToAdd?: InputMaybe<Array<Scalars['String']>>;
  categorizationMetadataValuesToRemove?: InputMaybe<Array<Scalars['String']>>;
  description?: InputMaybe<Scalars['String']>;
  id?: InputMaybe<Scalars['ID']>;
  name?: InputMaybe<Scalars['String']>;
};

export type CategorizationMetadataKey = {
  __typename?: 'CategorizationMetadataKey';
  adminAccess: Scalars['Boolean'];
  adminAccessBadgeColor: TagColorEnum;
  adminAccessIcon: Scalars['String'];
  description: Scalars['String'];
  id: Scalars['ID'];
  name: Scalars['String'];
  path: Scalars['String'];
  prettyAdminAccess: Scalars['String'];
  uniqueValues?: Maybe<Scalars['String']>;
};

/** The connection type for CategorizationMetadataKey. */
export type CategorizationMetadataKeyConnection = {
  __typename?: 'CategorizationMetadataKeyConnection';
  displayColumns: Array<DisplayColumn>;
  /** A list of edges. */
  edges: Array<CategorizationMetadataKeyEdge>;
  /** A list of nodes. */
  nodes: Array<CategorizationMetadataKey>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
  totalCount: Scalars['Int'];
};


/** The connection type for CategorizationMetadataKey. */
export type CategorizationMetadataKeyConnectionDisplayColumnsArgs = {
  resource: Scalars['String'];
  viewType: Scalars['String'];
};

/** An edge in a connection. */
export type CategorizationMetadataKeyEdge = {
  __typename?: 'CategorizationMetadataKeyEdge';
  /** A cursor for use in pagination. */
  cursor: Scalars['String'];
  /** The item at the end of the edge. */
  node: CategorizationMetadataKey;
};

export type CategorizationMetadataKeyInput = {
  adminAccess?: InputMaybe<Scalars['Boolean']>;
  currency?: InputMaybe<Scalars['String']>;
  description?: InputMaybe<Scalars['String']>;
  id?: InputMaybe<Scalars['ID']>;
  name: Scalars['String'];
};

export type CategorizationMetadataValue = {
  __typename?: 'CategorizationMetadataValue';
  createdAt: Scalars['DateTime'];
  id: Scalars['ID'];
  name: Scalars['String'];
  updatedAt: Scalars['DateTime'];
};

/** The connection type for CategorizationMetadataValue. */
export type CategorizationMetadataValueConnection = {
  __typename?: 'CategorizationMetadataValueConnection';
  displayColumns: Array<DisplayColumn>;
  /** A list of edges. */
  edges: Array<CategorizationMetadataValueEdge>;
  /** A list of nodes. */
  nodes: Array<CategorizationMetadataValue>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
  totalCount: Scalars['Int'];
};


/** The connection type for CategorizationMetadataValue. */
export type CategorizationMetadataValueConnectionDisplayColumnsArgs = {
  resource: Scalars['String'];
  viewType: Scalars['String'];
};

/** An edge in a connection. */
export type CategorizationMetadataValueEdge = {
  __typename?: 'CategorizationMetadataValueEdge';
  /** A cursor for use in pagination. */
  cursor: Scalars['String'];
  /** The item at the end of the edge. */
  node: CategorizationMetadataValue;
};

export type ChilipiperEvent = {
  __typename?: 'ChilipiperEvent';
  eventId: Scalars['String'];
  id: Scalars['ID'];
  reschedulable: Scalars['Boolean'];
  routerName: Scalars['String'];
  slotEnd: Scalars['DateTime'];
  slotStart: Scalars['DateTime'];
};

/** The connection type for ChilipiperEvent. */
export type ChilipiperEventConnection = {
  __typename?: 'ChilipiperEventConnection';
  displayColumns: Array<DisplayColumn>;
  /** A list of edges. */
  edges: Array<ChilipiperEventEdge>;
  /** A list of nodes. */
  nodes: Array<ChilipiperEvent>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
  totalCount: Scalars['Int'];
};


/** The connection type for ChilipiperEvent. */
export type ChilipiperEventConnectionDisplayColumnsArgs = {
  resource: Scalars['String'];
  viewType: Scalars['String'];
};

/** An edge in a connection. */
export type ChilipiperEventEdge = {
  __typename?: 'ChilipiperEventEdge';
  /** A cursor for use in pagination. */
  cursor: Scalars['String'];
  /** The item at the end of the edge. */
  node: ChilipiperEvent;
};

export type ColumnMapping = {
  __typename?: 'ColumnMapping';
  header: Scalars['String'];
  target: Scalars['String'];
};

export type ColumnMappingInput = {
  header: Scalars['String'];
  target: Scalars['String'];
};

export type ComplianceAnalytics = {
  __typename?: 'ComplianceAnalytics';
  accurate: Scalars['Int'];
  approved: Scalars['Int'];
  decisionAccuracy: Scalars['Float'];
  denied: Scalars['Int'];
  falseNegative: Scalars['Int'];
  falsePositive: Scalars['Int'];
  needsApproval: Scalars['Int'];
};

export enum Compliance__RuleActionEnum {
  High = 'high',
  Low = 'low',
  Medium = 'medium',
  VeryHigh = 'very_high'
}

export type Compliance__RuleInputType = {
  action?: InputMaybe<Compliance__RuleActionEnum>;
  conditions?: InputMaybe<Scalars['JSON']>;
  id?: InputMaybe<Scalars['ID']>;
  name?: InputMaybe<Scalars['String']>;
};

export type Compliance__RuleType = {
  __typename?: 'Compliance__RuleType';
  action: Scalars['String'];
  conditions: Scalars['JSON'];
  createdAt: Scalars['Date'];
  discardedAt?: Maybe<Scalars['Date']>;
  id: Scalars['ID'];
  name: Scalars['String'];
  path: Scalars['String'];
  sentenceConditions: Scalars['String'];
  updatedAt: Scalars['Date'];
};

/** The connection type for Compliance__RuleType. */
export type Compliance__RuleTypeConnection = {
  __typename?: 'Compliance__RuleTypeConnection';
  displayColumns: Array<DisplayColumn>;
  /** A list of edges. */
  edges: Array<Compliance__RuleTypeEdge>;
  /** A list of nodes. */
  nodes: Array<Compliance__RuleType>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
  totalCount: Scalars['Int'];
};


/** The connection type for Compliance__RuleType. */
export type Compliance__RuleTypeConnectionDisplayColumnsArgs = {
  resource: Scalars['String'];
  viewType: Scalars['String'];
};

/** An edge in a connection. */
export type Compliance__RuleTypeEdge = {
  __typename?: 'Compliance__RuleTypeEdge';
  /** A cursor for use in pagination. */
  cursor: Scalars['String'];
  /** The item at the end of the edge. */
  node: Compliance__RuleType;
};

export type ConfigurationError = {
  __typename?: 'ConfigurationError';
  details: Array<ConfigurationErrorDetail>;
  key: ErrorEnum;
  label: Scalars['String'];
};

export type ConfigurationErrorDetail = {
  __typename?: 'ConfigurationErrorDetail';
  billingCustomerId?: Maybe<Scalars['String']>;
  organizationId: Scalars['ID'];
  organizationName: Scalars['String'];
};

export type ConnectionBulkImport = {
  __typename?: 'ConnectionBulkImport';
  connection: ConnectionType;
  createdAt: Scalars['DateTime'];
  downloadPath?: Maybe<Scalars['String']>;
  filename?: Maybe<Scalars['String']>;
  flatfileSheetId: Scalars['String'];
  flatfileSpaceId: Scalars['String'];
  id: Scalars['ID'];
  importErrors: Array<Scalars['String']>;
  path: Scalars['String'];
  resourceCount?: Maybe<Scalars['Int']>;
  resourceType: ConnectionBulkImportResourceTypeEnum;
  status: ConnectionBulkImport__StatusEnum;
  statusTagColor: TagColorEnum;
  user: User;
};

export type ConnectionBulkImportAccountAchSettingInput = {
  connectionEndpointLabel?: InputMaybe<Scalars['String']>;
  direction?: InputMaybe<Scalars['String']>;
  immediateDestination?: InputMaybe<Scalars['String']>;
  immediateDestinationName?: InputMaybe<Scalars['String']>;
  immediateOrigin?: InputMaybe<Scalars['String']>;
  immediateOriginName?: InputMaybe<Scalars['String']>;
  internalAccountId?: InputMaybe<Scalars['String']>;
};

export type ConnectionBulkImportAccountCapabilityInput = {
  addressCountry?: InputMaybe<Scalars['String']>;
  addressLine1?: InputMaybe<Scalars['String']>;
  addressLine2?: InputMaybe<Scalars['String']>;
  addressLocality?: InputMaybe<Scalars['String']>;
  addressPostalCode?: InputMaybe<Scalars['String']>;
  addressRegion?: InputMaybe<Scalars['String']>;
  anyCurrency?: InputMaybe<Scalars['String']>;
  connectionId?: InputMaybe<Scalars['String']>;
  currencies?: InputMaybe<Scalars['String']>;
  direction?: InputMaybe<Scalars['String']>;
  identifier?: InputMaybe<Scalars['String']>;
  internalAccountId?: InputMaybe<Scalars['String']>;
  partyName?: InputMaybe<Scalars['String']>;
  paymentSubtypes?: InputMaybe<Scalars['String']>;
  paymentType?: InputMaybe<Scalars['String']>;
};

/** The connection type for ConnectionBulkImport. */
export type ConnectionBulkImportConnection = {
  __typename?: 'ConnectionBulkImportConnection';
  displayColumns: Array<DisplayColumn>;
  /** A list of edges. */
  edges: Array<ConnectionBulkImportEdge>;
  /** A list of nodes. */
  nodes: Array<ConnectionBulkImport>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
  totalCount: Scalars['Int'];
};


/** The connection type for ConnectionBulkImport. */
export type ConnectionBulkImportConnectionDisplayColumnsArgs = {
  resource: Scalars['String'];
  viewType: Scalars['String'];
};

/** An edge in a connection. */
export type ConnectionBulkImportEdge = {
  __typename?: 'ConnectionBulkImportEdge';
  /** A cursor for use in pagination. */
  cursor: Scalars['String'];
  /** The item at the end of the edge. */
  node: ConnectionBulkImport;
};

export type ConnectionBulkImportEntity = {
  __typename?: 'ConnectionBulkImportEntity';
  createdAt: Scalars['Date'];
  entity: ConnectionBulkImportEntityEntity;
  id: Scalars['ID'];
};

/** The connection type for ConnectionBulkImportEntity. */
export type ConnectionBulkImportEntityConnection = {
  __typename?: 'ConnectionBulkImportEntityConnection';
  displayColumns: Array<DisplayColumn>;
  /** A list of edges. */
  edges: Array<ConnectionBulkImportEntityEdge>;
  /** A list of nodes. */
  nodes: Array<ConnectionBulkImportEntity>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
  totalCount: Scalars['Int'];
};


/** The connection type for ConnectionBulkImportEntity. */
export type ConnectionBulkImportEntityConnectionDisplayColumnsArgs = {
  resource: Scalars['String'];
  viewType: Scalars['String'];
};

/** An edge in a connection. */
export type ConnectionBulkImportEntityEdge = {
  __typename?: 'ConnectionBulkImportEntityEdge';
  /** A cursor for use in pagination. */
  cursor: Scalars['String'];
  /** The item at the end of the edge. */
  node: ConnectionBulkImportEntity;
};

export type ConnectionBulkImportEntityEntity = AccountAchSetting | AccountCapability | InternalAccount;

export type ConnectionBulkImportInternalAccountInput = {
  accountNumber1?: InputMaybe<Scalars['String']>;
  accountNumber1Type?: InputMaybe<Scalars['String']>;
  accountNumber2?: InputMaybe<Scalars['String']>;
  accountNumber2Type?: InputMaybe<Scalars['String']>;
  achSetting1ConnectionEndpointLabel?: InputMaybe<Scalars['String']>;
  achSetting1Direction?: InputMaybe<Scalars['String']>;
  achSetting1ImmediateDestination?: InputMaybe<Scalars['String']>;
  achSetting1ImmediateDestinationName?: InputMaybe<Scalars['String']>;
  achSetting1ImmediateOrigin?: InputMaybe<Scalars['String']>;
  achSetting1ImmediateOriginName?: InputMaybe<Scalars['String']>;
  achSetting2ConnectionEndpointLabel?: InputMaybe<Scalars['String']>;
  achSetting2Direction?: InputMaybe<Scalars['String']>;
  achSetting2ImmediateDestination?: InputMaybe<Scalars['String']>;
  achSetting2ImmediateDestinationName?: InputMaybe<Scalars['String']>;
  achSetting2ImmediateOrigin?: InputMaybe<Scalars['String']>;
  achSetting2ImmediateOriginName?: InputMaybe<Scalars['String']>;
  capability1AddressCountry?: InputMaybe<Scalars['String']>;
  capability1AddressLine1?: InputMaybe<Scalars['String']>;
  capability1AddressLine2?: InputMaybe<Scalars['String']>;
  capability1AddressLocality?: InputMaybe<Scalars['String']>;
  capability1AddressPostalCode?: InputMaybe<Scalars['String']>;
  capability1AddressRegion?: InputMaybe<Scalars['String']>;
  capability1AnyCurrency?: InputMaybe<Scalars['String']>;
  capability1ConnectionId?: InputMaybe<Scalars['String']>;
  capability1Currencies?: InputMaybe<Scalars['String']>;
  capability1Direction?: InputMaybe<Scalars['String']>;
  capability1Identifier?: InputMaybe<Scalars['String']>;
  capability1PartyName?: InputMaybe<Scalars['String']>;
  capability1PaymentSubtypes?: InputMaybe<Scalars['String']>;
  capability1PaymentType?: InputMaybe<Scalars['String']>;
  capability2AddressCountry?: InputMaybe<Scalars['String']>;
  capability2AddressLine1?: InputMaybe<Scalars['String']>;
  capability2AddressLine2?: InputMaybe<Scalars['String']>;
  capability2AddressLocality?: InputMaybe<Scalars['String']>;
  capability2AddressPostalCode?: InputMaybe<Scalars['String']>;
  capability2AddressRegion?: InputMaybe<Scalars['String']>;
  capability2AnyCurrency?: InputMaybe<Scalars['String']>;
  capability2ConnectionId?: InputMaybe<Scalars['String']>;
  capability2Currencies?: InputMaybe<Scalars['String']>;
  capability2Direction?: InputMaybe<Scalars['String']>;
  capability2Identifier?: InputMaybe<Scalars['String']>;
  capability2PartyName?: InputMaybe<Scalars['String']>;
  capability2PaymentSubtypes?: InputMaybe<Scalars['String']>;
  capability2PaymentType?: InputMaybe<Scalars['String']>;
  capability3AddressCountry?: InputMaybe<Scalars['String']>;
  capability3AddressLine1?: InputMaybe<Scalars['String']>;
  capability3AddressLine2?: InputMaybe<Scalars['String']>;
  capability3AddressLocality?: InputMaybe<Scalars['String']>;
  capability3AddressPostalCode?: InputMaybe<Scalars['String']>;
  capability3AddressRegion?: InputMaybe<Scalars['String']>;
  capability3AnyCurrency?: InputMaybe<Scalars['String']>;
  capability3ConnectionId?: InputMaybe<Scalars['String']>;
  capability3Currencies?: InputMaybe<Scalars['String']>;
  capability3Direction?: InputMaybe<Scalars['String']>;
  capability3Identifier?: InputMaybe<Scalars['String']>;
  capability3PartyName?: InputMaybe<Scalars['String']>;
  capability3PaymentSubtypes?: InputMaybe<Scalars['String']>;
  capability3PaymentType?: InputMaybe<Scalars['String']>;
  capability4AddressCountry?: InputMaybe<Scalars['String']>;
  capability4AddressLine1?: InputMaybe<Scalars['String']>;
  capability4AddressLine2?: InputMaybe<Scalars['String']>;
  capability4AddressLocality?: InputMaybe<Scalars['String']>;
  capability4AddressPostalCode?: InputMaybe<Scalars['String']>;
  capability4AddressRegion?: InputMaybe<Scalars['String']>;
  capability4AnyCurrency?: InputMaybe<Scalars['String']>;
  capability4ConnectionId?: InputMaybe<Scalars['String']>;
  capability4Currencies?: InputMaybe<Scalars['String']>;
  capability4Direction?: InputMaybe<Scalars['String']>;
  capability4Identifier?: InputMaybe<Scalars['String']>;
  capability4PartyName?: InputMaybe<Scalars['String']>;
  capability4PaymentSubtypes?: InputMaybe<Scalars['String']>;
  capability4PaymentType?: InputMaybe<Scalars['String']>;
  capability5AddressCountry?: InputMaybe<Scalars['String']>;
  capability5AddressLine1?: InputMaybe<Scalars['String']>;
  capability5AddressLine2?: InputMaybe<Scalars['String']>;
  capability5AddressLocality?: InputMaybe<Scalars['String']>;
  capability5AddressPostalCode?: InputMaybe<Scalars['String']>;
  capability5AddressRegion?: InputMaybe<Scalars['String']>;
  capability5AnyCurrency?: InputMaybe<Scalars['String']>;
  capability5ConnectionId?: InputMaybe<Scalars['String']>;
  capability5Currencies?: InputMaybe<Scalars['String']>;
  capability5Direction?: InputMaybe<Scalars['String']>;
  capability5Identifier?: InputMaybe<Scalars['String']>;
  capability5PartyName?: InputMaybe<Scalars['String']>;
  capability5PaymentSubtypes?: InputMaybe<Scalars['String']>;
  capability5PaymentType?: InputMaybe<Scalars['String']>;
  currency?: InputMaybe<Scalars['String']>;
  name?: InputMaybe<Scalars['String']>;
  partyAddressCountry?: InputMaybe<Scalars['String']>;
  partyAddressLine1?: InputMaybe<Scalars['String']>;
  partyAddressLine2?: InputMaybe<Scalars['String']>;
  partyAddressLocality?: InputMaybe<Scalars['String']>;
  partyAddressPostalCode?: InputMaybe<Scalars['String']>;
  partyAddressRegion?: InputMaybe<Scalars['String']>;
  partyName?: InputMaybe<Scalars['String']>;
  routingNumber1?: InputMaybe<Scalars['String']>;
  routingNumber1PaymentType?: InputMaybe<Scalars['String']>;
  routingNumber1Type?: InputMaybe<Scalars['String']>;
  routingNumber2?: InputMaybe<Scalars['String']>;
  routingNumber2PaymentType?: InputMaybe<Scalars['String']>;
  routingNumber2Type?: InputMaybe<Scalars['String']>;
};

export enum ConnectionBulkImportResourceTypeEnum {
  AccountAchSetting = 'AccountACHSetting',
  AccountCapability = 'AccountCapability',
  InternalAccount = 'InternalAccount'
}

export enum ConnectionBulkImport__StatusEnum {
  Completed = 'completed',
  Failed = 'failed',
  Processing = 'processing'
}

export type ConnectionCreateFormType = {
  __typename?: 'ConnectionCreateFormType';
  entitySelectOptions: Array<SelectSimpleOption>;
};

export type ConnectionEndpoint = {
  __typename?: 'ConnectionEndpoint';
  canPromote: Scalars['Boolean'];
  connection: ConnectionType;
  connectionEndpointTemplate?: Maybe<ConnectionEndpointTemplate>;
  createdAt: Scalars['Date'];
  discardedAt?: Maybe<Scalars['Date']>;
  endpoint: Endpoint;
  endpointAssociation: EndpointAssociation;
  endpointId: Scalars['String'];
  filters: Scalars['JSON'];
  id: Scalars['ID'];
  label: EndpointLabelEnum;
  liveMode: Scalars['Boolean'];
  operationalStatus: OperationalStatusEnum;
  operationsEndpoint: Operations__Endpoint;
  organizationId: Scalars['ID'];
  path: Scalars['String'];
  updatedAt: Scalars['Date'];
  vendorConfigs: Array<VendorConfig>;
  vendorSubscriptions: Array<VendorSubscription>;
};

/** The connection type for ConnectionEndpoint. */
export type ConnectionEndpointConnection = {
  __typename?: 'ConnectionEndpointConnection';
  displayColumns: Array<DisplayColumn>;
  /** A list of edges. */
  edges: Array<ConnectionEndpointEdge>;
  /** A list of nodes. */
  nodes: Array<ConnectionEndpoint>;
  /** Information to aid in pagination. */
  pageInfo: PageInfo;
  totalCount: Scalars['Int'];
};


/** The connection type for ConnectionEndpoint. */
export type ConnectionEndpointConnectionDisplayColumnsArgs = {
  resource: Scalars['String'];
  viewType: Scalars['String'];
};

/** An edge in a connection. */
export type ConnectionEndpointEdge = {
  __typename?: 'ConnectionEndpointEdge';
  /** A cursor for use in pagination. */
  cursor: Scalars['String'];
  /** The item at the end of the edge. */
  node: ConnectionEndpoint;
};

export type ConnectionEndpointInputType = {
  otherInputs: Array<FlexibleInputType>;
  strategy: Scalars['String'];
};

export type ConnectionEndpointTemplate = {
  __typename?: 'ConnectionEndpointTemplate';
  entity: VendorIdEnum;
  fields: Array<ConnectionEndpointTemplateField>;
  id: ConnectionEndpointTemplateIdEnum;
};

export type ConnectionEndpointTemplateField = {
  __typename?: 'ConnectionEndpointTemplateField';
  disabled: Scalars['Boolean'];
  name: Scalars['String'];
  options?: Maybe<Array<Scalars['String']>>;
  required: Scalars['Boolean'];
  value?: Maybe<Scalars['BaseScalar']>;
};

export enum ConnectionEndpointTemplateIdEnum {
  GoldmanSachsApi = 'GoldmanSachsAPI',
  Jpmcgti = 'JPMCGTI'
}

export type ConnectionExtraFieldsType = {
  __typename?: 'ConnectionExtraFieldsType';
  entity: Scalars['String'];
  fields: Array<FormFieldType>;
};
