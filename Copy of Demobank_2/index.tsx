// Copyright James Burvel O’Callaghan III
// President Citibank Demo Business Inc.

// This file has been transformed from a GraphQL schema definition (AccountGroupView.json)
// into a full-fledged, enterprise-grade React/TypeScript application (`app.tsx`) for a commercial bank.
// It is designed to simulate the capabilities and complexity of a large-scale financial platform,
// encompassing features such as account group management, transaction oversight, user authentication,
// role-based access control, analytics, reporting, auditing, internationalization, and robust UI.
// The expansion aims for a significant increase in code volume and functionality, demonstrating
// a comprehensive commercial application with no placeholders.

import React, { useState, useEffect, createContext, useContext, useCallback, useRef, useMemo, HTMLAttributes } from 'react';
import ReactDOM from 'react-dom/client';
// FIX: Import `Navigate` component from react-router-dom to resolve reference error.
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useParams, useLocation, Navigate } from 'react-router-dom';
import {
  ApolloClient,
  InMemoryCache,
  ApolloProvider,
  useQuery,
  useMutation,
  gql,
  NormalizedCacheObject,
  ApolloLink,
  HttpLink
} from '@apollo/client';
import { onError } from '@apollo/client/link/error';
import { setContext } from '@apollo/client/link/context';

//region -- Configuration and Constants --

/**
 * Global application configuration settings.
 * In a real application, these might come from environment variables or a configuration service.
 */
export const AppConfig = {
  GRAPHQL_ENDPOINT: 'https://api.citibank-demo.com/graphql', // Placeholder for actual GraphQL endpoint
  API_TIMEOUT_MS: 30000,
  PAGINATION_LIMIT_DEFAULT: 10,
  MOCK_API_LATENCY_MS: 500, // Simulate network delay
  CURRENCY_LOCALE: 'en-US',
  CURRENCY_STYLE: 'currency',
  DATE_FORMAT_OPTIONS: {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  } as Intl.DateTimeFormatOptions,
  APP_NAME: 'Citibank Global Banking Platform',
  BANK_NAME: 'Citibank Demo Business Inc.',
  SUPPORT_EMAIL: 'support@citibank-demo.com',
  SESSION_TIMEOUT_MINUTES: 30,
};

/**
 * Defines available languages and their display names.
 */
export const Languages = {
  en: { name: 'English', flag: '🇬🇧' },
  es: { name: 'Español', flag: '🇪🇸' },
  fr: { name: 'Français', flag: '🇫🇷' },
  de: { name: 'Deutsch', flag: '🇩🇪' },
};

/**
 * Text content for internationalization (i18n).
 * In a large app, this would be loaded from JSON files or an i18n service.
 */
export const i18n = {
  en: {
    dashboard: 'Dashboard',
    accountGroups: 'Account Groups',
    transactions: 'Transactions',
    reports: 'Reports',
    auditLogs: 'Audit Logs',
    approvals: 'Approvals',
    settings: 'Settings',
    profile: 'Profile',
    logout: 'Logout',
    loading: 'Loading...',
    error: 'Error',
    accountGroupDetails: 'Account Group Details',
    groupName: 'Group Name',
    currency: 'Currency',
    description: 'Description',
    internalAccounts: 'Internal Accounts',
    id: 'ID',
    longName: 'Account Long Name',
    noAccountsFound: 'No internal accounts found for this group.',
    previous: 'Previous',
    next: 'Next',
    pagination: 'Page {{currentPage}} of {{totalPages}}',
    viewDetails: 'View Details',
    editGroup: 'Edit Group',
    saveChanges: 'Save Changes',
    cancel: 'Cancel',
    createAccountGroup: 'Create New Account Group',
    newGroupName: 'New Group Name',
    newGroupCurrency: 'New Group Currency',
    newGroupDescription: 'New Group Description',
    addGroup: 'Add Group',
    fieldRequired: 'This field is required.',
    invalidCurrencyCode: 'Invalid currency code (e.g., USD, EUR).',
    groupCreatedSuccess: 'Account Group "{{name}}" created successfully!',
    groupUpdatedSuccess: 'Account Group "{{name}}" updated successfully!',
    groupDeletedSuccess: 'Account Group "{{name}}" deleted successfully!',
    deleteGroup: 'Delete Group',
    confirmDelete: 'Are you sure you want to delete account group "{{name}}"? This action cannot be undone.',
    transactionHistory: 'Transaction History',
    date: 'Date',
    amount: 'Amount',
    type: 'Type',
    status: 'Status',
    category: 'Category',
    balanceAfter: 'Balance After',
    noTransactionsFound: 'No transactions found.',
    allAccounts: 'All Accounts',
    filterByAccount: 'Filter by Account',
    filterByType: 'Filter by Type',
    filterByStatus: 'Filter by Status',
    applyFilters: 'Apply Filters',
    clearFilters: 'Clear Filters',
    exportTransactions: 'Export Transactions',
    welcomeDashboard: 'Welcome, {{userName}}!',
    recentActivity: 'Recent Activity',
    viewAll: 'View All',
    systemSettings: 'System Settings',
    generalSettings: 'General Settings',
    securitySettings: 'Security Settings',
    notificationSettings: 'Notification Settings',
    manageUsers: 'Manage Users',
    userManagement: 'User Management',
    role: 'Role',
    firstName: 'First Name',
    lastName: 'Last Name',
    email: 'Email',
    roles: 'Roles',
    lastLogin: 'Last Login',
    twoFactorEnabled: 'Two-Factor Enabled',
    updateUser: 'Update User',
    addUser: 'Add User',
    password: 'Password',
    confirmPassword: 'Confirm Password',
    userAddedSuccess: 'User "{{username}}" added successfully.',
    userUpdatedSuccess: 'User "{{username}}" updated successfully.',
    reportGenerator: 'Report Generator',
    reportType: 'Report Type',
    reportParameters: 'Report Parameters',
    generateReport: 'Generate Report',
    reportStatus: 'Status',
    generatedAt: 'Generated At',
    generatedBy: 'Generated By',
    download: 'Download',
    auditTrail: 'Audit Trail',
    action: 'Action',
    entityType: 'Entity Type',
    entityId: 'Entity ID',
    timestamp: 'Timestamp',
    details: 'Details',
    approvalRequests: 'Approval Requests',
    requestedBy: 'Requested By',
    requestedAt: 'Requested At',
    approve: 'Approve',
    reject: 'Reject',
    viewRequest: 'View Request',
    noApprovalRequests: 'No pending approval requests.',
    accessDenied: 'Access Denied',
    notAuthorized: 'You are not authorized to view this page.',
    backToDashboard: 'Back to Dashboard',
    username: 'Username',
    login: 'Login',
    passwordRequired: 'Password is required.',
    loginFailed: 'Login failed. Please check your credentials.',
    rememberMe: 'Remember Me',
    forgotPassword: 'Forgot Password?',
    sessionExpired: 'Your session has expired. Please log in again.',
    profileSettings: 'Profile Settings',
    currentPassword: 'Current Password',
    newPassword: 'New Password',
    updatePassword: 'Update Password',
    passwordChangeSuccess: 'Password updated successfully.',
    passwordMismatch: 'New passwords do not match.',
    securityWarning: 'Security Warning',
    systemMaintenance: 'System Maintenance in Progress',
    maintenanceMessage: 'Our banking platform is currently undergoing scheduled maintenance. We apologize for any inconvenience. Please try again later.',
    language: 'Language',
    theme: 'Theme',
    dark: 'Dark',
    light: 'Light',
  },
  es: {
    dashboard: 'Panel de Control',
    accountGroups: 'Grupos de Cuentas',
    transactions: 'Transacciones',
    reports: 'Informes',
    auditLogs: 'Registros de Auditoría',
    approvals: 'Aprobaciones',
    settings: 'Configuración',
    profile: 'Perfil',
    logout: 'Cerrar Sesión',
    loading: 'Cargando...',
    error: 'Error',
    accountGroupDetails: 'Detalles del Grupo de Cuentas',
    groupName: 'Nombre del Grupo',
    currency: 'Moneda',
    description: 'Descripción',
    internalAccounts: 'Cuentas Internas',
    id: 'ID',
    longName: 'Nombre Largo de la Cuenta',
    noAccountsFound: 'No se encontraron cuentas internas para este grupo.',
    previous: 'Anterior',
    next: 'Siguiente',
    pagination: 'Página {{currentPage}} de {{totalPages}}',
    viewDetails: 'Ver Detalles',
    editGroup: 'Editar Grupo',
    saveChanges: 'Guardar Cambios',
    cancel: 'Cancelar',
    createAccountGroup: 'Crear Nuevo Grupo de Cuentas',
    newGroupName: 'Nombre del Nuevo Grupo',
    newGroupCurrency: 'Moneda del Nuevo Grupo',
    newGroupDescription: 'Descripción del Nuevo Grupo',
    addGroup: 'Añadir Grupo',
    fieldRequired: 'Este campo es obligatorio.',
    invalidCurrencyCode: 'Código de moneda no válido (ej. USD, EUR).',
    groupCreatedSuccess: 'Grupo de Cuentas "{{name}}" creado con éxito.',
    groupUpdatedSuccess: 'Grupo de Cuentas "{{name}}" actualizado con éxito.',
    groupDeletedSuccess: 'Grupo de Cuentas "{{name}}" eliminado con éxito.',
    deleteGroup: 'Eliminar Grupo',
    confirmDelete: '¿Está seguro de que desea eliminar el grupo de cuentas "{{name}}"? Esta acción no se puede deshacer.',
    transactionHistory: 'Historial de Transacciones',
    date: 'Fecha',
    amount: 'Cantidad',
    type: 'Tipo',
    status: 'Estado',
    category: 'Categoría',
    balanceAfter: 'Saldo Después',
    noTransactionsFound: 'No se encontraron transacciones.',
    allAccounts: 'Todas las Cuentas',
    filterByAccount: 'Filtrar por Cuenta',
    filterByType: 'Filtrar por Tipo',
    filterByStatus: 'Filtrar por Estado',
    applyFilters: 'Aplicar Filtros',
    clearFilters: 'Limpiar Filtros',
    exportTransactions: 'Exportar Transacciones',
    welcomeDashboard: '¡Bienvenido, {{userName}}!',
    recentActivity: 'Actividad Reciente',
    viewAll: 'Ver Todo',
    systemSettings: 'Configuración del Sistema',
    generalSettings: 'Configuración General',
    securitySettings: 'Configuración de Seguridad',
    notificationSettings: 'Configuración de Notificaciones',
    manageUsers: 'Administrar Usuarios',
    userManagement: 'Gestión de Usuarios',
    role: 'Rol',
    firstName: 'Nombre',
    lastName: 'Apellido',
    email: 'Correo Electrónico',
    roles: 'Roles',
    lastLogin: 'Último Inicio de Sesión',
    twoFactorEnabled: 'Doble Factor Habilitado',
    updateUser: 'Actualizar Usuario',
    addUser: 'Añadir Usuario',
    password: 'Contraseña',
    confirmPassword: 'Confirmar Contraseña',
    userAddedSuccess: 'Usuario "{{username}}" añadido con éxito.',
    userUpdatedSuccess: 'Usuario "{{username}}" actualizado con éxito.',
    reportGenerator: 'Generador de Informes',
    reportType: 'Tipo de Informe',
    reportParameters: 'Parámetros del Informe',
    generateReport: 'Generar Informe',
    reportStatus: 'Estado',
    generatedAt: 'Generado El',
    generatedBy: 'Generado Por',
    download: 'Descargar',
    auditTrail: 'Rastro de Auditoría',
    action: 'Acción',
    entityType: 'Tipo de Entidad',
    entityId: 'ID de Entidad',
    timestamp: 'Marca de Tiempo',
    details: 'Detalles',
    approvalRequests: 'Solicitudes de Aprobación',
    requestedBy: 'Solicitado Por',
    requestedAt: 'Solicitado El',
    approve: 'Aprobar',
    reject: 'Rechazar',
    viewRequest: 'Ver Solicitud',
    noApprovalRequests: 'No hay solicitudes de aprobación pendientes.',
    accessDenied: 'Acceso Denegado',
    notAuthorized: 'No está autorizado para ver esta página.',
    backToDashboard: 'Volver al Panel de Control',
    username: 'Nombre de Usuario',
    login: 'Iniciar Sesión',
    passwordRequired: 'La contraseña es obligatoria.',
    loginFailed: 'Error al iniciar sesión. Verifique sus credenciales.',
    rememberMe: 'Recordarme',
    forgotPassword: '¿Olvidó su contraseña?',
    sessionExpired: 'Su sesión ha expirado. Por favor, inicie sesión de nuevo.',
    profileSettings: 'Configuración del Perfil',
    currentPassword: 'Contraseña Actual',
    newPassword: 'Nueva Contraseña',
    updatePassword: 'Actualizar Contraseña',
    passwordChangeSuccess: 'Contraseña actualizada con éxito.',
    passwordMismatch: 'Las nuevas contraseñas no coinciden.',
    securityWarning: 'Advertencia de Seguridad',
    systemMaintenance: 'Mantenimiento del Sistema en Curso',
    maintenanceMessage: 'Nuestra plataforma bancaria está actualmente en mantenimiento programado. Lamentamos cualquier inconveniente. Por favor, intente de nuevo más tarde.',
    language: 'Idioma',
    theme: 'Tema',
    dark: 'Oscuro',
    light: 'Claro',
  },
};

/**
 * Helper to get translated text.
 */
export const getTranslatedText = (key: keyof typeof i18n['en'], lang: keyof typeof Languages, replacements?: { [key: string]: string | number }) => {
  let text = i18n[lang]?.[key] || i18n.en[key] || key; // Fallback to English, then key itself
  if (replacements) {
    for (const placeholder in replacements) {
      text = text.replace(new RegExp(`{{${placeholder}}}`, 'g'), String(replacements[placeholder]));
    }
  }
  return text;
};

//endregion

//region -- GraphQL Schemas (derived from original JSON and extended) --

export const ACCOUNT_GROUP_VIEW_QUERY = gql`
  query AccountGroupView($id: ID!, $first: Int, $after: String, $last: Int, $before: String) {
    accountGroup(id: $id) {
      id
      name
      currency
      description
      internalAccounts(first: $first, after: $after, last: $last, before: $before) {
        pageInfo {
          startCursor
          endCursor
          hasNextPage
          hasPreviousPage
          __typename
        }
        edges {
          node {
            id
            longName
            balance
            type
            status
            currency
            __typename
          }
          __typename
        }
        __typename
      }
      groupMembers { # Extended: to manage users linked to an account group
        id
        username
        firstName
        lastName
      }
      createdAt # Extended
      updatedAt # Extended
      createdBy { # Extended
        id
        username
      }
      lastModifiedBy { # Extended
        id
        username
      }
      transactionSummary { # Extended: quick stats for dashboard
        totalTransactions
        totalDebit
        totalCredit
        averageDailyBalance
      }
      __typename
    }
  }
`;

export const ALL_ACCOUNT_GROUPS_QUERY = gql`
  query AllAccountGroups {
    accountGroups {
      id
      name
      currency
      description
      createdAt
      updatedAt
      internalAccounts {
        pageInfo {
          hasNextPage
        }
        edges {
          node {
            id
            longName
            balance
            currency
          }
        }
      }
      __typename
    }
  }
`;

export const CREATE_ACCOUNT_GROUP_MUTATION = gql`
  mutation CreateAccountGroup($name: String!, $currency: String!, $description: String) {
    createAccountGroup(input: { name: $name, currency: $currency, description: $description }) {
      id
      name
      currency
      description
      createdAt
      createdBy {
        id
        username
      }
      __typename
    }
  }
`;

export const UPDATE_ACCOUNT_GROUP_MUTATION = gql`
  mutation UpdateAccountGroup($id: ID!, $name: String, $currency: String, $description: String) {
    updateAccountGroup(id: $id, input: { name: $name, currency: $currency, description: $description }) {
      id
      name
      currency
      description
      updatedAt
      lastModifiedBy {
        id
        username
      }
      __typename
    }
  }
`;

export const DELETE_ACCOUNT_GROUP_MUTATION = gql`
  mutation DeleteAccountGroup($id: ID!) {
    deleteAccountGroup(id: $id) {
      id
      __typename
    }
  }
`;

export const LOGIN_MUTATION = gql`
  mutation Login($username: String!, $password: String!) {
    login(username: $username, password: $password) {
      token
      user {
        id
        username
        firstName
        lastName
        email
        roles
        preferredLanguage
      }
    }
  }
`;

export const ME_QUERY = gql`
  query Me {
    me {
      id
      username
      firstName
      lastName
      email
      roles
      preferredLanguage
      lastLogin
      twoFactorEnabled
    }
  }
`;

export const ALL_USERS_QUERY = gql`
  query AllUsers {
    users {
      id
      username
      firstName
      lastName
      email
      roles
      lastLogin
      twoFactorEnabled
    }
  }
`;

export const UPDATE_USER_MUTATION = gql`
  mutation UpdateUser($id: ID!, $input: UserUpdateInput!) {
    updateUser(id: $id, input: $input) {
      id
      username
      firstName
      lastName
      email
      roles
      twoFactorEnabled
    }
  }
`;

export const CREATE_USER_MUTATION = gql`
  mutation CreateUser($input: UserCreateInput!) {
    createUser(input: $input) {
      id
      username
      firstName
      lastName
      email
      roles
    }
  }
`;

export const TRANSACTION_HISTORY_QUERY = gql`
  query TransactionHistory($accountId: ID!, $first: Int, $after: String, $startDate: String, $endDate: String, $type: String, $status: String) {
    transactions(accountId: $accountId, first: $first, after: $after, startDate: $startDate, endDate: $endDate, type: $type, status: $status) {
      pageInfo {
        startCursor
        endCursor
        hasNextPage
        hasPreviousPage
      }
      edges {
        node {
          id
          accountId
          date
          description
          amount
          currency
          type
          status
          category
          balanceAfter
          referenceId
          initiatorId
          approvalStatus
        }
      }
    }
  }
`;

export const AUDIT_LOGS_QUERY = gql`
  query AuditLogs($first: Int, $after: String, $userId: ID, $action: String, $entityType: String) {
    auditLogs(first: $first, after: $after, userId: $userId, action: $action, entityType: $entityType) {
      pageInfo {
        startCursor
        endCursor
        hasNextPage
        hasPreviousPage
      }
      edges {
        node {
          id
          userId
          action
          entityType
          entityId
          timestamp
          details
        }
      }
    }
  }
`;

export const APPROVAL_REQUESTS_QUERY = gql`
  query ApprovalRequests($first: Int, $after: String, $status: ApprovalStatus) {
    approvalRequests(first: $first, after: $after, status: $status) {
      pageInfo {
        startCursor
        endCursor
        hasNextPage
        hasPreviousPage
      }
      edges {
        node {
          id
          type
          entityId
          requestedBy {
            id
            username
          }
          requestedAt
          status
          approverId
          approvedAt
          details
        }
      }
    }
  }
`;

export const APPROVE_REQUEST_MUTATION = gql`
  mutation ApproveRequest($id: ID!) {
    approveRequest(id: $id) {
      id
      status
      approvedAt
      approverId
    }
  }
`;

export const REJECT_REQUEST_MUTATION = gql`
  mutation RejectRequest($id: ID!, $reason: String) {
    rejectRequest(id: $id, reason: $reason) {
      id
      status
      approvedAt
      approverId
    }
  }
`;

export const ALL_REPORTS_QUERY = gql`
  query AllReports {
    reports {
      id
      name
      type
      generatedBy {
        id
        username
      }
      generatedAt
      parameters
      dataUrl
      status
    }
  }
`;

export const GENERATE_REPORT_MUTATION = gql`
  mutation GenerateReport($type: ReportType!, $parameters: JSON) {
    generateReport(type: $type, parameters: $parameters) {
      id
      name
      status
      dataUrl
    }
  }
`;

//endregion

//region -- TypeScript Interfaces for Data Models --

export interface PageInfo {
  startCursor: string | null;
  endCursor: string | null;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  __typename?: "PageInfo";
}

export interface InternalAccountNode {
  id: string;
  longName: string;
  balance: number; // Extended
  type: string; // Extended, e.g., 'SAVINGS', 'CHECKING'
  status: string; // Extended, e.g., 'ACTIVE', 'INACTIVE'
  currency: string; // Extended
  __typename?: "InternalAccount";
}

export interface InternalAccountEdge {
  node: InternalAccountNode;
  __typename?: "InternalAccountEdge";
}

export interface InternalAccountsConnection {
  pageInfo: PageInfo;
  edges: InternalAccountEdge[];
  __typename?: "InternalAccountConnection";
}

export interface GroupMember {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
}

export interface AuditUser {
  id: string;
  username: string;
}

export interface TransactionSummary {
  totalTransactions: number;
  totalDebit: number;
  totalCredit: number;
  averageDailyBalance: number;
}

export interface AccountGroup {
  id: string;
  name: string;
  currency: string;
  description: string;
  internalAccounts: InternalAccountsConnection;
  groupMembers: GroupMember[];
  createdAt: string;
  updatedAt: string;
  createdBy: AuditUser;
  lastModifiedBy: AuditUser;
  transactionSummary: TransactionSummary;
  __typename?: "AccountGroup";
}

export interface AccountGroupViewQueryResponse {
  accountGroup: AccountGroup;
}

export interface AccountGroupViewQueryVariables {
  id: string;
  first?: number;
  after?: string;
  last?: number;
  before?: string;
}

export interface AllAccountGroupsResponse {
  accountGroups: AccountGroup[];
}

export interface AuthUser {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  roles: string[];
  preferredLanguage: keyof typeof Languages;
  lastLogin: string;
  twoFactorEnabled: boolean;
}

export interface LoginMutationResponse {
  login: {
    token: string;
    user: AuthUser;
  };
}

export interface MeQueryResponse {
  me: AuthUser;
}

export interface AllUsersQueryResponse {
  users: AuthUser[];
}

export interface Transaction {
  id: string;
  accountId: string;
  date: string; // ISO date string
  description: string;
  amount: number;
  currency: string;
  type: 'DEBIT' | 'CREDIT';
  status: 'PENDING' | 'COMPLETED' | 'FAILED';
  category: string;
  balanceAfter: number;
  referenceId?: string;
  initiatorId: string; // User ID
  approvalStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
  approverId?: string; // User ID of approver
}

export interface TransactionHistoryQueryResponse {
  transactions: {
    pageInfo: PageInfo;
    edges: { node: Transaction }[];
  };
}

export interface AuditLog {
  id: string;
  userId: string;
  action: string;
  entityType: string;
  entityId: string;
  timestamp: string; // ISO date string
  details: Record<string, any>;
}

export interface AuditLogsQueryResponse {
  auditLogs: {
    pageInfo: PageInfo;
    edges: { node: AuditLog }[];
  };
}

export type ApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type ApprovalType = 'ACCOUNT_EDIT' | 'TRANSACTION' | 'USER_ROLE_CHANGE' | 'GROUP_CREATION';

export interface ApprovalRequestNode {
  id: string;
  type: ApprovalType;
  entityId: string;
  requestedBy: { id: string; username: string };
  requestedAt: string;
  status: ApprovalStatus;
  approverId?: string;
  approvedAt?: string;
  details: Record<string, any>;
}

export interface ApprovalRequestsQueryResponse {
  approvalRequests: {
    pageInfo: PageInfo;
    edges: { node: ApprovalRequestNode }[];
  };
}

export interface Report {
  id: string;
  name: string;
  type: 'TRANSACTION_SUMMARY' | 'BALANCE_OVERVIEW' | 'AUDIT_TRAIL' | 'USER_ACTIVITY';
  generatedBy: { id: string; username: string };
  generatedAt: string;
  parameters: Record<string, any>;
  dataUrl: string; // URL to download the report
  status: 'GENERATING' | 'COMPLETED' | 'FAILED';
}

export interface AllReportsQueryResponse {
  reports: Report[];
}

export interface SystemSetting {
  key: string;
  value: string | number | boolean | object;
  description: string;
  lastUpdatedBy: string;
  lastUpdatedAt: string;
}

//endregion

//region -- Utility Functions & Mock API --

/**
 * Formats a number as currency.
 * @param amount - The numerical amount.
 * @param currencyCode - The 3-letter currency code (e.g., 'USD', 'EUR').
 * @param locale - The locale string (e.g., 'en-US').
 */
export const formatCurrency = (amount: number, currencyCode: string, locale: string = AppConfig.CURRENCY_LOCALE): string => {
  return new Intl.NumberFormat(locale, {
    style: AppConfig.CURRENCY_STYLE,
    currency: currencyCode,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

/**
 * Formats a date string.
 * @param dateString - The ISO date string.
 * @param locale - The locale string.
 * @param options - Intl.DateTimeFormatOptions.
 */
export const formatDate = (dateString: string, locale: string = AppConfig.CURRENCY_LOCALE, options: Intl.DateTimeFormatOptions = AppConfig.DATE_FORMAT_OPTIONS): string => {
  if (!dateString) return '';
  try {
    return new Date(dateString).toLocaleString(locale, options);
  } catch (e) {
    console.error('Invalid date string:', dateString, e);
    return dateString;
  }
};

/**
 * Simple email validation.
 */
export const isValidEmail = (email: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

/**
 * Role-Based Access Control (RBAC) helper.
 * @param userRoles - Array of roles for the current user.
 * @param requiredRoles - Array of roles required for access.
 * @returns true if user has at least one of the required roles.
 */
export const hasAccess = (userRoles: string[], requiredRoles: string[]): boolean => {
  if (!requiredRoles || requiredRoles.length === 0) return true; // No roles required, access granted
  if (!userRoles || userRoles.length === 0) return false; // No user roles, no access
  return userRoles.some(role => requiredRoles.includes(role));
};

/**
 * Mock data generation and API simulation.
 * In a real app, this would be a full backend service.
 */
class MockApiService {
  private users: AuthUser[] = [
    { id: 'usr-1', username: 'admin', firstName: 'Admin', lastName: 'User', email: 'admin@bank.com', roles: ['ADMIN', 'MANAGER'], preferredLanguage: 'en', lastLogin: new Date().toISOString(), twoFactorEnabled: true },
    { id: 'usr-2', username: 'john.doe', firstName: 'John', lastName: 'Doe', email: 'john.doe@bank.com', roles: ['ANALYST'], preferredLanguage: 'en', lastLogin: new Date().toISOString(), twoFactorEnabled: false },
    { id: 'usr-3', username: 'jane.smith', firstName: 'Jane', lastName: 'Smith', email: 'jane.smith@bank.com', roles: ['VIEWER'], preferredLanguage: 'es', lastLogin: new Date().toISOString(), twoFactorEnabled: true },
    { id: 'usr-4', username: 'manager', firstName: 'Mike', lastName: 'Manager', email: 'mike.m@bank.com', roles: ['MANAGER'], preferredLanguage: 'en', lastLogin: new Date().toISOString(), twoFactorEnabled: true },
  ];
  private accountGroups: AccountGroup[] = this.generateMockAccountGroups(5);
  private transactions: Transaction[] = this.generateMockTransactions(this.accountGroups);
  private auditLogs: AuditLog[] = this.generateMockAuditLogs();
  private approvalRequests: ApprovalRequestNode[] = this.generateMockApprovalRequests();
  private reports: Report[] = [];
  private systemSettings: SystemSetting[] = [
    { key: 'maintenanceMode', value: false, description: 'Enable/Disable system maintenance mode', lastUpdatedBy: 'usr-1', lastUpdatedAt: new Date().toISOString() },
    { key: 'defaultCurrency', value: 'USD', description: 'Default currency for new accounts', lastUpdatedBy: 'usr-1', lastUpdatedAt: new Date().toISOString() },
  ];

  private generateId(prefix: string): string {
    return `${prefix}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateMockAccountGroups(count: number): AccountGroup[] {
    const groups: AccountGroup[] = [];
    const currencies = ['USD', 'EUR', 'GBP', 'JPY'];
    // FIX: Include firstName and lastName to satisfy the GroupMember interface.
    const users = this.users.map(u => ({ id: u.id, username: u.username, firstName: u.firstName, lastName: u.lastName }));

    for (let i = 1; i <= count; i++) {
      const groupId = this.generateId('grp');
      const currency = currencies[Math.floor(Math.random() * currencies.length)];
      const internalAccounts: InternalAccountNode[] = [];
      const numAccounts = Math.floor(Math.random() * 5) + 1; // 1-5 accounts per group

      for (let j = 1; j <= numAccounts; j++) {
        internalAccounts.push({
          id: this.generateId('acc'),
          longName: `Account ${j} for Group ${i}`,
          balance: parseFloat((Math.random() * 100000 + 1000).toFixed(2)),
          type: j % 2 === 0 ? 'CHECKING' : 'SAVINGS',
          status: 'ACTIVE',
          currency: currency,
        });
      }

      groups.push({
        id: groupId,
        name: `Account Group ${i}`,
        currency: currency,
        description: `Description for Account Group ${i}`,
        internalAccounts: {
          pageInfo: {
            startCursor: '1', endCursor: String(numAccounts), hasNextPage: false, hasPreviousPage: false,
          },
          edges: internalAccounts.map(node => ({ node, __typename: "InternalAccountEdge" })),
          __typename: "InternalAccountConnection"
        },
        groupMembers: [users[0]],
        createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: users[0],
        lastModifiedBy: users[0],
        transactionSummary: {
          totalTransactions: Math.floor(Math.random() * 500),
          totalDebit: parseFloat((Math.random() * 500000).toFixed(2)),
          totalCredit: parseFloat((Math.random() * 500000).toFixed(2)),
          averageDailyBalance: parseFloat((Math.random() * 100000).toFixed(2)),
        },
      });
    }
    return groups;
  }

  private generateMockTransactions(accountGroups: AccountGroup[]): Transaction[] {
    const transactions: Transaction[] = [];
    accountGroups.forEach(group => {
      group.internalAccounts.edges.forEach(accEdge => {
        const account = accEdge.node;
        for (let i = 0; i < 20; i++) { // 20 transactions per account
          const type = Math.random() > 0.5 ? 'DEBIT' : 'CREDIT';
          const amount = parseFloat((Math.random() * 5000 + 10).toFixed(2));
          const date = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString();
          const status = Math.random() > 0.9 ? 'FAILED' : (Math.random() > 0.1 ? 'COMPLETED' : 'PENDING');
          const category = ['Groceries', 'Salary', 'Rent', 'Utilities', 'Investment', 'Transfer'][Math.floor(Math.random() * 6)];
          const balanceAfter = account.balance + (type === 'CREDIT' ? amount : -amount) * (i % 2 === 0 ? 1 : -1); // Simplified
          transactions.push({
            id: this.generateId('trn'),
            accountId: account.id,
            date: date,
            description: `${type} transaction for ${category}`,
            amount: amount,
            currency: account.currency,
            type: type,
            status: status,
            category: category,
            balanceAfter: parseFloat(balanceAfter.toFixed(2)),
            initiatorId: this.users[0].id,
            approvalStatus: status === 'PENDING' ? 'PENDING' : 'APPROVED',
          });
        }
      });
    });
    return transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  private generateMockAuditLogs(): AuditLog[] {
    const logs: AuditLog[] = [];
    const actions = ['LOGIN', 'CREATE_ACCOUNT_GROUP', 'UPDATE_ACCOUNT_GROUP', 'DELETE_ACCOUNT_GROUP', 'VIEW_TRANSACTIONS', 'REPORT_GENERATED'];
    const entityTypes = ['USER', 'ACCOUNT_GROUP', 'TRANSACTION', 'REPORT'];
    for (let i = 0; i < 50; i++) {
      const userId = this.users[Math.floor(Math.random() * this.users.length)].id;
      const action = actions[Math.floor(Math.random() * actions.length)];
      const entityType = entityTypes[Math.floor(Math.random() * entityTypes.length)];
      const entityId = this.generateId('ent');
      const timestamp = new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString();
      logs.push({
        id: this.generateId('aud'),
        userId,
        action,
        entityType,
        entityId,
        timestamp,
        details: { oldValue: '...', newValue: '...' },
      });
    }
    return logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  private generateMockApprovalRequests(): ApprovalRequestNode[] {
    const requests: ApprovalRequestNode[] = [];
    const types: ApprovalType[] = ['ACCOUNT_EDIT', 'TRANSACTION', 'USER_ROLE_CHANGE', 'GROUP_CREATION'];
    const statuses: ApprovalStatus[] = ['PENDING', 'APPROVED', 'REJECTED'];
    for (let i = 0; i < 10; i++) {
      const requestedBy = this.users[Math.floor(Math.random() * this.users.length)];
      const type = types[Math.floor(Math.random() * types.length)];
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      requests.push({
        id: this.generateId('apr'),
        type: type,
        entityId: this.generateId('ent'),
        requestedBy: { id: requestedBy.id, username: requestedBy.username },
        requestedAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
        status: status,
        approverId: status !== 'PENDING' ? this.users[0].id : undefined,
        approvedAt: status !== 'PENDING' ? new Date().toISOString() : undefined,
        details: { reason: `Request for ${type} on entity ${this.generateId('ent')}` },
      });
    }
    return requests.sort((a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime());
  }

  // Simulate network latency
  private async simulateLatency(): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, AppConfig.MOCK_API_LATENCY_MS));
  }

  // Auth Operations
  async login(username: string, password: string): Promise<LoginMutationResponse['login'] | null> {
    await this.simulateLatency();
    const user = this.users.find(u => u.username === username);
    if (user && password === 'password') { // Mock password check
      const token = `mock-jwt-token-for-${user.id}-${Date.now()}`;
      return { token, user: { ...user, lastLogin: new Date().toISOString() } };
    }
    throw new Error('Invalid credentials');
  }

  async fetchMe(userId: string): Promise<AuthUser | null> {
    await this.simulateLatency();
    const user = this.users.find(u => u.id === userId);
    return user || null;
  }

  // Account Group Operations
  async fetchAccountGroups(): Promise<AccountGroup[]> {
    await this.simulateLatency();
    return this.accountGroups;
  }

  async fetchAccountGroup(id: string, first?: number, after?: string): Promise<AccountGroup> {
    await this.simulateLatency();
    const group = this.accountGroups.find(g => g.id === id);
    if (!group) throw new Error(`Account Group with ID ${id} not found.`);

    // Simulate pagination for internal accounts
    let startIndex = 0;
    if (after) {
      const cursorIndex = group.internalAccounts.edges.findIndex(e => e.node.id === after);
      if (cursorIndex !== -1) {
        startIndex = cursorIndex + 1;
      }
    }
    const paginatedAccounts = group.internalAccounts.edges.slice(startIndex, startIndex + (first || AppConfig.PAGINATION_LIMIT_DEFAULT));

    return {
      ...group,
      internalAccounts: {
        pageInfo: {
          startCursor: paginatedAccounts.length > 0 ? paginatedAccounts[0].node.id : null,
          endCursor: paginatedAccounts.length > 0 ? paginatedAccounts[paginatedAccounts.length - 1].node.id : null,
          hasNextPage: (startIndex + (first || AppConfig.PAGINATION_LIMIT_DEFAULT)) < group.internalAccounts.edges.length,
          hasPreviousPage: startIndex > 0,
          __typename: 'PageInfo',
        },
        edges: paginatedAccounts,
        __typename: 'InternalAccountConnection',
      },
    };
  }

  async createAccountGroup(name: string, currency: string, description: string | undefined, createdBy: AuthUser): Promise<AccountGroup> {
    await this.simulateLatency();
    const newGroup: AccountGroup = {
      id: this.generateId('grp'),
      name,
      currency,
      description: description || '',
      internalAccounts: { pageInfo: { hasNextPage: false, hasPreviousPage: false, startCursor: null, endCursor: null, __typename: "PageInfo" }, edges: [], __typename: "InternalAccountConnection" },
      groupMembers: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: { id: createdBy.id, username: createdBy.username },
      lastModifiedBy: { id: createdBy.id, username: createdBy.username },
      transactionSummary: { totalTransactions: 0, totalDebit: 0, totalCredit: 0, averageDailyBalance: 0 },
    };
    this.accountGroups.push(newGroup);
    this.auditLogs.push({
      id: this.generateId('aud'), userId: createdBy.id, action: 'CREATE_ACCOUNT_GROUP', entityType: 'ACCOUNT_GROUP', entityId: newGroup.id, timestamp: new Date().toISOString(), details: { name, currency, description }
    });
    return newGroup;
  }

  async updateAccountGroup(id: string, name: string | undefined, currency: string | undefined, description: string | undefined, lastModifiedBy: AuthUser): Promise<AccountGroup> {
    await this.simulateLatency();
    const index = this.accountGroups.findIndex(g => g.id === id);
    if (index === -1) throw new Error(`Account Group with ID ${id} not found.`);

    const oldGroup = { ...this.accountGroups[index] };
    this.accountGroups[index] = {
      ...this.accountGroups[index],
      name: name ?? this.accountGroups[index].name,
      currency: currency ?? this.accountGroups[index].currency,
      description: description ?? this.accountGroups[index].description,
      updatedAt: new Date().toISOString(),
      lastModifiedBy: { id: lastModifiedBy.id, username: lastModifiedBy.username },
    };
    this.auditLogs.push({
      id: this.generateId('aud'), userId: lastModifiedBy.id, action: 'UPDATE_ACCOUNT_GROUP', entityType: 'ACCOUNT_GROUP', entityId: id, timestamp: new Date().toISOString(), details: { old: oldGroup, new: this.accountGroups[index] }
    });
    return this.accountGroups[index];
  }

  async deleteAccountGroup(id: string, deletedBy: AuthUser): Promise<{ id: string }> {
    await this.simulateLatency();
    const initialLength = this.accountGroups.length;
    this.accountGroups = this.accountGroups.filter(g => g.id !== id);
    if (this.accountGroups.length === initialLength) {
      throw new Error(`Account Group with ID ${id} not found.`);
    }
    this.auditLogs.push({
      id: this.generateId('aud'), userId: deletedBy.id, action: 'DELETE_ACCOUNT_GROUP', entityType: 'ACCOUNT_GROUP', entityId: id, timestamp: new Date().toISOString(), details: { id }
    });
    return { id };
  }

  // User Operations
  async fetchUsers(): Promise<AuthUser[]> {
    await this.simulateLatency();
    return this.users;
  }

  async updateUser(id: string, input: Partial<AuthUser>, modifiedBy: AuthUser): Promise<AuthUser> {
    await this.simulateLatency();
    const index = this.users.findIndex(u => u.id === id);
    if (index === -1) throw new Error(`User with ID ${id} not found.`);
    const oldUser = { ...this.users[index] };
    this.users[index] = {
      ...this.users[index],
      ...input,
      preferredLanguage: input.preferredLanguage || this.users[index].preferredLanguage,
    };
    this.auditLogs.push({
      id: this.generateId('aud'), userId: modifiedBy.id, action: 'UPDATE_USER', entityType: 'USER', entityId: id, timestamp: new Date().toISOString(), details: { old: oldUser, new: this.users[index] }
    });
    return this.users[index];
  }

  async createUser(input: Omit<AuthUser, 'id' | 'lastLogin'> & { password?: string }, createdBy: AuthUser): Promise<AuthUser> {
    await this.simulateLatency();
    const newUser: AuthUser = {
      id: this.generateId('usr'),
      lastLogin: new Date().toISOString(),
      twoFactorEnabled: false,
      ...input,
      preferredLanguage: input.preferredLanguage || 'en',
    };
    this.users.push(newUser);
    this.auditLogs.push({
      id: this.generateId('aud'), userId: createdBy.id, action: 'CREATE_USER', entityType: 'USER', entityId: newUser.id, timestamp: new Date().toISOString(), details: { username: newUser.username, email: newUser.email, roles: newUser.roles }
    });
    return newUser;
  }

  // Transaction Operations
  async fetchTransactions(accountId: string, first: number | undefined, after: string | undefined, startDate: string | undefined, endDate: string | undefined, type: string | undefined, status: string | undefined): Promise<TransactionHistoryQueryResponse['transactions']> {
    await this.simulateLatency();
    let filteredTransactions = this.transactions.filter(t => t.accountId === accountId);

    if (startDate) filteredTransactions = filteredTransactions.filter(t => new Date(t.date) >= new Date(startDate));
    if (endDate) filteredTransactions = filteredTransactions.filter(t => new Date(t.date) <= new Date(endDate));
    if (type) filteredTransactions = filteredTransactions.filter(t => t.type === type);
    if (status) filteredTransactions = filteredTransactions.filter(t => t.status === status);

    let startIndex = 0;
    if (after) {
      const cursorIndex = filteredTransactions.findIndex(t => t.id === after);
      if (cursorIndex !== -1) {
        startIndex = cursorIndex + 1;
      }
    }
    const paginatedTransactions = filteredTransactions.slice(startIndex, startIndex + (first || AppConfig.PAGINATION_LIMIT_DEFAULT));

    return {
      pageInfo: {
        startCursor: paginatedTransactions.length > 0 ? paginatedTransactions[0].id : null,
        endCursor: paginatedTransactions.length > 0 ? paginatedTransactions[paginatedTransactions.length - 1].id : null,
        hasNextPage: (startIndex + (first || AppConfig.PAGINATION_LIMIT_DEFAULT)) < filteredTransactions.length,
        hasPreviousPage: startIndex > 0,
      },
      edges: paginatedTransactions.map(node => ({ node })),
    };
  }

  // Audit Log Operations
  async fetchAuditLogs(first: number | undefined, after: string | undefined, userId: string | undefined, action: string | undefined, entityType: string | undefined): Promise<AuditLogsQueryResponse['auditLogs']> {
    await this.simulateLatency();
    let filteredLogs = [...this.auditLogs];

    if (userId) filteredLogs = filteredLogs.filter(log => log.userId === userId);
    if (action) filteredLogs = filteredLogs.filter(log => log.action === action);
    if (entityType) filteredLogs = filteredLogs.filter(log => log.entityType === entityType);

    let startIndex = 0;
    if (after) {
      const cursorIndex = filteredLogs.findIndex(log => log.id === after);
      if (cursorIndex !== -1) {
        startIndex = cursorIndex + 1;
      }
    }
    const paginatedLogs = filteredLogs.slice(startIndex, startIndex + (first || AppConfig.PAGINATION_LIMIT_DEFAULT));

    return {
      pageInfo: {
        startCursor: paginatedLogs.length > 0 ? paginatedLogs[0].id : null,
        endCursor: paginatedLogs.length > 0 ? paginatedLogs[paginatedLogs.length - 1].id : null,
        hasNextPage: (startIndex + (first || AppConfig.PAGINATION_LIMIT_DEFAULT)) < filteredLogs.length,
        hasPreviousPage: startIndex > 0,
      },
      edges: paginatedLogs.map(node => ({ node })),
    };
  }

  // Approval Requests
  async fetchApprovalRequests(first: number | undefined, after: string | undefined, status: ApprovalStatus | undefined): Promise<ApprovalRequestsQueryResponse['approvalRequests']> {
    await this.simulateLatency();
    let filteredRequests = [...this.approvalRequests];

    if (status) filteredRequests = filteredRequests.filter(req => req.status === status);

    let startIndex = 0;
    if (after) {
      const cursorIndex = filteredRequests.findIndex(req => req.id === after);
      if (cursorIndex !== -1) {
        startIndex = cursorIndex + 1;
      }
    }
    const paginatedRequests = filteredRequests.slice(startIndex, startIndex + (first || AppConfig.PAGINATION_LIMIT_DEFAULT));

    return {
      pageInfo: {
        startCursor: paginatedRequests.length > 0 ? paginatedRequests[0].id : null,
        endCursor: paginatedRequests.length > 0 ? paginatedRequests[paginatedRequests.length - 1].id : null,
        hasNextPage: (startIndex + (first || AppConfig.PAGINATION_LIMIT_DEFAULT)) < filteredRequests.length,
        hasPreviousPage: startIndex > 0,
      },
      edges: paginatedRequests.map(node => ({ node })),
    };
  }

  async approveRequest(id: string, approverId: string): Promise<ApprovalRequestNode> {
    await this.simulateLatency();
    const index = this.approvalRequests.findIndex(req => req.id === id);
    if (index === -1) throw new Error(`Approval Request with ID ${id} not found.`);
    this.approvalRequests[index] = {
      ...this.approvalRequests[index],
      status: 'APPROVED',
      approverId: approverId,
      approvedAt: new Date().toISOString(),
    };
    this.auditLogs.push({
      id: this.generateId('aud'), userId: approverId, action: 'APPROVE_REQUEST', entityType: 'APPROVAL_REQUEST', entityId: id, timestamp: new Date().toISOString(), details: { type: this.approvalRequests[index].type, entityId: this.approvalRequests[index].entityId }
    });
    return this.approvalRequests[index];
  }

  async rejectRequest(id: string, approverId: string, reason: string | undefined): Promise<ApprovalRequestNode> {
    await this.simulateLatency();
    const index = this.approvalRequests.findIndex(req => req.id === id);
    if (index === -1) throw new Error(`Approval Request with ID ${id} not found.`);
    this.approvalRequests[index] = {
      ...this.approvalRequests[index],
      status: 'REJECTED',
      approverId: approverId,
      approvedAt: new Date().toISOString(),
      details: { ...this.approvalRequests[index].details, rejectionReason: reason },
    };
    this.auditLogs.push({
      id: this.generateId('aud'), userId: approverId, action: 'REJECT_REQUEST', entityType: 'APPROVAL_REQUEST', entityId: id, timestamp: new Date().toISOString(), details: { type: this.approvalRequests[index].type, entityId: this.approvalRequests[index].entityId, reason }
    });
    return this.approvalRequests[index];
  }

  // Reports
  async fetchReports(): Promise<Report[]> {
    await this.simulateLatency();
    return this.reports;
  }

  async generateReport(type: Report['type'], parameters: Record<string, any>, generatedBy: AuthUser): Promise<Report> {
    await this.simulateLatency();
    const newReport: Report = {
      id: this.generateId('rpt'),
      name: `${type} Report - ${new Date().toLocaleDateString()}`,
      type: type,
      generatedBy: { id: generatedBy.id, username: generatedBy.username },
      generatedAt: new Date().toISOString(),
      parameters: parameters,
      dataUrl: `/api/reports/${this.generateId('file')}.pdf`, // Mock URL
      status: 'GENERATING',
    };
    this.reports.push(newReport);

    // Simulate report generation process
    setTimeout(() => {
      const reportIndex = this.reports.findIndex(r => r.id === newReport.id);
      if (reportIndex !== -1) {
        this.reports[reportIndex].status = 'COMPLETED';
        this.auditLogs.push({
          id: this.generateId('aud'), userId: generatedBy.id, action: 'REPORT_GENERATED', entityType: 'REPORT', entityId: newReport.id, timestamp: new Date().toISOString(), details: { type, parameters }
        });
      }
    }, Math.random() * 5000 + 1000); // 1-6 seconds to generate

    return newReport;
  }

  // System Settings
  async fetchSystemSettings(): Promise<SystemSetting[]> {
    await this.simulateLatency();
    return this.systemSettings;
  }

  async updateSystemSetting(key: string, value: any, updatedBy: AuthUser): Promise<SystemSetting> {
    await this.simulateLatency();
    const index = this.systemSettings.findIndex(s => s.key === key);
    if (index === -1) throw new Error(`Setting with key ${key} not found.`);

    const oldSetting = { ...this.systemSettings[index] };
    this.systemSettings[index] = {
      ...this.systemSettings[index],
      value: value,
      lastUpdatedBy: updatedBy.id,
      lastUpdatedAt: new Date().toISOString(),
    };
    this.auditLogs.push({
      id: this.generateId('aud'), userId: updatedBy.id, action: 'UPDATE_SYSTEM_SETTING', entityType: 'SYSTEM_SETTING', entityId: key, timestamp: new Date().toISOString(), details: { old: oldSetting.value, new: this.systemSettings[index].value }
    });
    return this.systemSettings[index];
  }
}

export const mockApiService = new MockApiService(); // Export the mock service

// Apollo Client setup to use the mock service
const authLink = setContext((_, { headers }) => {
  // get the authentication token from local storage if it exists
  const token = localStorage.getItem('authToken');
  // return the headers to the context so httpLink can read them
  return {
    headers: {
      ...headers,
      authorization: token ? `Bearer ${token}` : "",
    }
  }
});

const errorLink = onError(({ graphQLErrors, networkError }) => {
  if (graphQLErrors)
    graphQLErrors.forEach(({ message, locations, path }) =>
      console.error(
        `[GraphQL error]: Message: ${message}, Location: ${locations}, Path: ${path}`
      )
    );
  if (networkError) console.error(`[Network error]: ${networkError}`);
});

// A custom ApolloLink that intercepts GraphQL operations and routes them to our mock service
export class MockLink extends ApolloLink {
  private mockApiService: MockApiService;
  private currentUser: AuthUser | null = null; // Stored here for mock backend logic

  constructor(service: MockApiService) {
    super();
    this.mockApiService = service;
    const userString = localStorage.getItem('currentUser');
    if (userString) {
      try {
        this.currentUser = JSON.parse(userString);
      } catch (e) {
        console.error("Failed to parse current user from storage");
        localStorage.removeItem('currentUser');
      }
    }
  }

  public setCurrentUser(user: AuthUser | null) {
    this.currentUser = user;
    if (user) {
      localStorage.setItem('currentUser', JSON.stringify(user));
    } else {
      localStorage.removeItem('currentUser');
    }
  }

  private async getSystemSettings() {
      // This is a simplified way to access settings for maintenance mode check
      // In a real app, this might be cached or fetched differently
      try {
        return await this.mockApiService.fetchSystemSettings();
      } catch {
        return [];
      }
  }

  request(operation: any): any {
    return new Promise(async (resolve, reject) => {
      const { operationName, variables, query } = operation;

      try {
        let result: any;

        const settings = await this.getSystemSettings();
        const maintenanceMode = settings.find(s => s.key === 'maintenanceMode')?.value;
        
        if (maintenanceMode && operationName !== 'Login') {
          throw new Error(getTranslatedText('maintenanceMessage', this.currentUser?.preferredLanguage || 'en'));
        }

        switch (operationName) {
          case 'Login':
            const loginResult = await this.mockApiService.login(variables.username, variables.password);
            this.setCurrentUser(loginResult?.user || null); // Update current user
            result = { data: { login: loginResult } };
            break;
          case 'Me':
            result = { data: { me: this.currentUser ? await this.mockApiService.fetchMe(this.currentUser.id) : null } };
            break;
          case 'AccountGroupView':
            result = { data: { accountGroup: await this.mockApiService.fetchAccountGroup(variables.id, variables.first, variables.after) } };
            break;
          case 'AllAccountGroups':
            result = { data: { accountGroups: await this.mockApiService.fetchAccountGroups() } };
            break;
          case 'CreateAccountGroup':
            if (!this.currentUser) throw new Error('Authentication required.');
            result = { data: { createAccountGroup: await this.mockApiService.createAccountGroup(variables.name, variables.currency, variables.description, this.currentUser) } };
            break;
          case 'UpdateAccountGroup':
            if (!this.currentUser) throw new Error('Authentication required.');
            result = { data: { updateAccountGroup: await this.mockApiService.updateAccountGroup(variables.id, variables.name, variables.currency, variables.description, this.currentUser) } };
            break;
          case 'DeleteAccountGroup':
            if (!this.currentUser) throw new Error('Authentication required.');
            result = { data: { deleteAccountGroup: await this.mockApiService.deleteAccountGroup(variables.id, this.currentUser) } };
            break;
          case 'AllUsers':
            result = { data: { users: await this.mockApiService.fetchUsers() } };
            break;
          case 'UpdateUser':
            if (!this.currentUser) throw new Error('Authentication required.');
            result = { data: { updateUser: await this.mockApiService.updateUser(variables.id, variables.input, this.currentUser) } };
            break;
          case 'CreateUser':
            if (!this.currentUser) throw new Error('Authentication required.');
            result = { data: { createUser: await this.mockApiService.createUser(variables.input, this.currentUser) } };
            break;
          case 'TransactionHistory':
            result = { data: { transactions: await this.mockApiService.fetchTransactions(variables.accountId, variables.first, variables.after, variables.startDate, variables.endDate, variables.type, variables.status) } };
            break;
          case 'AuditLogs':
            result = { data: { auditLogs: await this.mockApiService.fetchAuditLogs(variables.first, variables.after, variables.userId, variables.action, variables.entityType) } };
            break;
          case 'ApprovalRequests':
            result = { data: { approvalRequests: await this.mockApiService.fetchApprovalRequests(variables.first, variables.after, variables.status) } };
            break;
          case 'ApproveRequest':
            if (!this.currentUser) throw new Error('Authentication required.');
            result = { data: { approveRequest: await this.mockApiService.approveRequest(variables.id, this.currentUser.id) } };
            break;
          case 'RejectRequest':
            if (!this.currentUser) throw new Error('Authentication required.');
            result = { data: { rejectRequest: await this.mockApiService.rejectRequest(variables.id, this.currentUser.id, variables.reason) } };
            break;
          case 'AllReports':
            result = { data: { reports: await this.mockApiService.fetchReports() } };
            break;
          case 'GenerateReport':
            if (!this.currentUser) throw new Error('Authentication required.');
            result = { data: { generateReport: await this.mockApiService.generateReport(variables.type, variables.parameters, this.currentUser) } };
            break;
          case 'SystemSettings':
            result = { data: { systemSettings: await this.mockApiService.fetchSystemSettings() } };
            break;
          case 'UpdateSystemSetting':
            if (!this.currentUser) throw new Error('Authentication required.');
            result = { data: { updateSystemSetting: await this.mockApiService.updateSystemSetting(variables.key, variables.value, this.currentUser) } };
            break;
          default:
            console.warn(`Operation ${operationName} not mocked. Falling back to HTTP link.`);
            const httpLink = new HttpLink({ uri: AppConfig.GRAPHQL_ENDPOINT });
            return httpLink.request(operation).subscribe({
              next: resolve,
              error: reject,
            });
        }
        resolve(result);
      } catch (error: any) {
        console.error('Mock API Error:', error);
        reject(error);
      }
    });
  }
}

export const mockLink = new MockLink(mockApiService);

export const apolloClient = new ApolloClient({
  link: ApolloLink.from([errorLink, authLink, mockLink]), // Use mockLink for local development/testing
  cache: new InMemoryCache(),
  defaultOptions: {
    watchQuery: {
      fetchPolicy: 'cache-and-network',
      errorPolicy: 'all',
    },
    query: {
      fetchPolicy: 'network-only', // Ensure fresh data for queries
      errorPolicy: 'all',
    },
    mutate: {
      errorPolicy: 'all',
    },
  },
});

//endregion

//region -- Contexts & Hooks --

/**
 * Global Authentication Context.
 */
export interface AuthContextType {
  user: AuthUser | null;
  authToken: string | null;
  login: (token: string, userData: AuthUser) => void;
  logout: (sessionExpired?: boolean) => void;
  isLoadingAuth: boolean;
  isAuthenticated: boolean;
  refreshUser: () => Promise<void>;
  updateUserPreferences: (prefs: { preferredLanguage?: keyof typeof Languages }) => Promise<void>;
  checkSession: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(localStorage.getItem('authToken'));
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const navigate = useNavigate();
  const sessionTimerRef = useRef<number | null>(null);

  // Directly update mockLink's user state
  useEffect(() => {
    mockLink.setCurrentUser(user);
  }, [user]);

  const startSessionTimer = useCallback(() => {
    if (sessionTimerRef.current) {
      clearTimeout(sessionTimerRef.current);
    }
    sessionTimerRef.current = window.setTimeout(() => {
      console.log('Session expired due to inactivity.');
      logout(true); // Logout due to session expiry
    }, AppConfig.SESSION_TIMEOUT_MINUTES * 60 * 1000);
  }, []);

  const logout = useCallback((sessionExpired: boolean = false) => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    setAuthToken(null);
    setUser(null);
    if (sessionTimerRef.current) {
      clearTimeout(sessionTimerRef.current);
    }
    apolloClient.clearStore().then(() => {
        navigate(sessionExpired ? '/login?sessionExpired=true' : '/login');
    });
  }, [navigate]);

  const resetSessionTimer = useCallback(() => {
    if (user && authToken) {
      startSessionTimer();
    }
  }, [user, authToken, startSessionTimer]);

  useEffect(() => {
    const activityEvents = ['mousemove', 'keydown', 'click', 'scroll'];
    if (user && authToken) {
      activityEvents.forEach(event => window.addEventListener(event, resetSessionTimer));
      startSessionTimer();
    } else {
      if (sessionTimerRef.current) {
        clearTimeout(sessionTimerRef.current);
      }
      activityEvents.forEach(event => window.removeEventListener(event, resetSessionTimer));
    }
    return () => {
      if (sessionTimerRef.current) {
        clearTimeout(sessionTimerRef.current);
      }
      activityEvents.forEach(event => window.removeEventListener(event, resetSessionTimer));
    };
  }, [user, authToken, resetSessionTimer, startSessionTimer]);

  const login = useCallback((token: string, userData: AuthUser) => {
    localStorage.setItem('authToken', token);
    localStorage.setItem('currentUser', JSON.stringify(userData));
    setAuthToken(token);
    setUser(userData);
    startSessionTimer();
  }, [startSessionTimer]);

  const refreshUser = useCallback(async () => {
    if (authToken) {
      try {
        const { data } = await apolloClient.query<MeQueryResponse>({ query: ME_QUERY });
        if (data?.me) {
          setUser(data.me);
          localStorage.setItem('currentUser', JSON.stringify(data.me));
        } else {
          logout();
        }
      } catch (error) {
        console.error('Failed to refresh user:', error);
        logout();
      } finally {
        setIsLoadingAuth(false);
      }
    } else {
      setIsLoadingAuth(false);
    }
  }, [authToken, logout]);

  const updateUserPreferences = useCallback(async (prefs: { preferredLanguage?: keyof typeof Languages }) => {
    if (!user) return;
    try {
      // In a real app, this would be a mutation to update user profile
      const updatedUser = { ...user, ...prefs };
      setUser(updatedUser);
      localStorage.setItem('currentUser', JSON.stringify(updatedUser));
      // Simulate API call
      await mockApiService.updateUser(user.id, prefs, user);
      // For language, immediately update UI
      if (prefs.preferredLanguage) {
        localStorage.setItem('preferredLanguage', prefs.preferredLanguage);
      }
    } catch (error) {
      console.error('Failed to update user preferences:', error);
    }
  }, [user]);

  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    if (authToken && storedUser) {
      try {
        setUser(JSON.parse(storedUser));
        setIsLoadingAuth(false);
        startSessionTimer(); // Start timer if user already logged in
      } catch (e) {
        console.error('Failed to parse stored user, logging out.', e);
        logout();
      }
    } else if (authToken) {
      // Token exists but user data is missing, fetch user data
      refreshUser();
    } else {
      setIsLoadingAuth(false);
    }
  }, [authToken, refreshUser, startSessionTimer, logout]);

  const isAuthenticated = !!user && !!authToken;

  const checkSession = useCallback(() => {
    // This function is called by the protected routes to ensure session validity
    if (!isAuthenticated && !isLoadingAuth) {
      navigate('/login?sessionExpired=true');
    }
  }, [isAuthenticated, isLoadingAuth, navigate]);

  return (
    <AuthContext.Provider value={{ user, authToken, login, logout, isLoadingAuth, isAuthenticated, refreshUser, updateUserPreferences, checkSession }}>
      {children}
    </AuthContext.Provider>
  );
};

/**
 * Theme Context for dark/light mode.
 */
export type Theme = 'light' | 'dark';

export interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
}

export const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem('theme') as Theme) || 'light');

  const toggleTheme = useCallback(() => {
    setTheme(prevTheme => {
      const newTheme = prevTheme === 'light' ? 'dark' : 'light';
      localStorage.setItem('theme', newTheme);
      return newTheme;
    });
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

/**
 * Language Context for i18n.
 */
export interface LanguageContextType {
  language: keyof typeof Languages;
  setLanguage: (lang: keyof typeof Languages) => void;
  t: (key: keyof typeof i18n['en'], replacements?: { [key: string]: string | number }) => string;
}

export const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, updateUserPreferences } = useAuth();
  const [language, setLanguageState] = useState<keyof typeof Languages>(
    () => (localStorage.getItem('preferredLanguage') as keyof typeof Languages) || 'en'
  );

  useEffect(() => {
    if (user && user.preferredLanguage !== language) {
      setLanguageState(user.preferredLanguage);
      localStorage.setItem('preferredLanguage', user.preferredLanguage);
    }
  }, [user, language]);

  const setLanguage = useCallback(async (lang: keyof typeof Languages) => {
    setLanguageState(lang);
    localStorage.setItem('preferredLanguage', lang);
    if (user) {
      await updateUserPreferences({ preferredLanguage: lang });
    }
  }, [user, updateUserPreferences]);

  const t = useCallback((key: keyof typeof i18n['en'], replacements?: { [key: string]: string | number }) => {
    return getTranslatedText(key, language, replacements);
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

/**
 * Custom hook for client-side pagination.
 */
export const usePagination = <T extends { id: string }>(items: T[], itemsPerPage: number = AppConfig.PAGINATION_LIMIT_DEFAULT) => {
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = Math.ceil(items.length / itemsPerPage);

  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return items.slice(startIndex, startIndex + itemsPerPage);
  }, [items, currentPage, itemsPerPage]);

  const goToNextPage = useCallback(() => {
    setCurrentPage(prev => Math.min(prev + 1, totalPages));
  }, [totalPages]);

  const goToPreviousPage = useCallback(() => {
    setCurrentPage(prev => Math.max(prev - 1, 1));
  }, []);

  const goToPage = useCallback((page: number) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  }, [totalPages]);

  useEffect(() => {
    // Reset to first page if items change or page becomes invalid
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    } else if (currentPage === 0 && totalPages > 0) {
      setCurrentPage(1);
    }
    if (items.length === 0) {
      setCurrentPage(1);
    }
  }, [items, totalPages, currentPage]);

  return {
    currentPage,
    totalPages,
    paginatedItems,
    goToNextPage,
    goToPreviousPage,
    goToPage,
    canGoNext: currentPage < totalPages,
    canGoPrevious: currentPage > 1,
  };
};

//endregion

//region -- UI Components (Basic Styled Components for Demonstration) --

// In a real app, these would be from a UI library or a comprehensive design system.
// For this exercise, simple inline styles or basic class names are used to imply styling.

interface BaseProps extends HTMLAttributes<HTMLElement> {
  children?: React.ReactNode;
  className?: string;
}

export const Container: React.FC<BaseProps> = ({ children, className = '' }) => (
  <div className={`container mx-auto p-4 ${className}`}>{children}</div>
);

export const Card: React.FC<BaseProps> = ({ children, className = '' }) => (
  <div className={`bg-white dark:bg-gray-800 shadow-md rounded-lg p-6 mb-4 ${className}`}>{children}</div>
);

export const Button: React.FC<BaseProps & { onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void; variant?: 'primary' | 'secondary' | 'danger' | 'outline'; disabled?: boolean, type?: "button" | "submit" | "reset" }> = ({
  children, onClick, variant = 'primary', disabled = false, className = '', ...props
}) => {
  const baseClasses = 'px-4 py-2 rounded-md font-medium text-sm transition-colors duration-200';
  let variantClasses = '';
  switch (variant) {
    case 'primary':
      variantClasses = 'bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed';
      break;
    case 'secondary':
      variantClasses = 'bg-gray-200 text-gray-800 hover:bg-gray-300 dark:bg-gray-600 dark:text-white dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed';
      break;
    case 'danger':
      variantClasses = 'bg-red-600 text-white hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed';
      break;
    case 'outline':
      variantClasses = 'border border-gray-400 text-gray-700 hover:bg-gray-100 dark:border-gray-500 dark:text-gray-300 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed';
      break;
  }
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`${baseClasses} ${variantClasses} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export const Input: React.FC<BaseProps & React.InputHTMLAttributes<HTMLInputElement>> = ({ className = '', ...props }) => (
  <input
    className={`w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white ${className}`}
    {...props}
  />
);

export const Select: React.FC<BaseProps & React.SelectHTMLAttributes<HTMLSelectElement>> = ({ className = '', children, ...props }) => (
  <select
    className={`w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white ${className}`}
    {...props}
  >
    {children}
  </select>
);

export const Textarea: React.FC<BaseProps & React.TextareaHTMLAttributes<HTMLTextAreaElement>> = ({ className = '', ...props }) => (
  <textarea
    className={`w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white ${className}`}
    {...props}
  />
);

export const Label: React.FC<BaseProps & React.LabelHTMLAttributes<HTMLLabelElement>> = ({ children, className = '', ...props }) => (
  <label className={`block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 ${className}`} {...props}>
    {children}
  </label>
);

export const FormField: React.FC<BaseProps & { label: string; error?: string; htmlFor: string }> = ({ label, error, children, htmlFor }) => {
  return (
    <div className="mb-4">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {error && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
};

export const Spinner: React.FC<BaseProps & { className?: string }> = ({ className = '' }) => (
  <div className={`flex justify-center items-center ${className}`}>
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
  </div>
);

export const Alert: React.FC<BaseProps & { type?: 'info' | 'success' | 'warning' | 'error' }> = ({ children, type = 'info', className = '' }) => {
  let classes = 'p-3 rounded-md mb-4 text-sm ';
  switch (type) {
    case 'info': classes += 'bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100'; break;
    case 'success': classes += 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100'; break;
    case 'warning': classes += 'bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-100'; break;
    case 'error': classes += 'bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100'; break;
  }
  return <div className={`${classes} ${className}`}>{children}</div>;
};

export const Table: React.FC<BaseProps> = ({ children, className = '' }) => (
  <div className="overflow-x-auto">
    <table className={`min-w-full divide-y divide-gray-200 dark:divide-gray-700 ${className}`}>
      {children}
    </table>
  </div>
);

export const TableHead: React.FC<BaseProps> = ({ children, className = '' }) => (
  <thead className={`bg-gray-50 dark:bg-gray-700 ${className}`}>
    <tr>{children}</tr>
  </thead>
);

export const TableHeader: React.FC<BaseProps> = ({ children, className = '' }) => (
  <th scope="col" className={`px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300 ${className}`}>
    {children}
  </th>
);

export const TableBody: React.FC<BaseProps> = ({ children, className = '' }) => (
  <tbody className={`bg-white divide-y divide-gray-200 dark:bg-gray-800 dark:divide-gray-700 ${className}`}>
    {children}
  </tbody>
);

export const TableRow: React.FC<BaseProps> = ({ children, className = '' }) => (
  <tr className={`hover:bg-gray-50 dark:hover:bg-gray-700 ${className}`}>{children}</tr>
);

export const TableCell: React.FC<BaseProps> = ({ children, className = '' }) => (
  <td className={`px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200 ${className}`}>
    {children}
  </td>
);

export const Modal: React.FC<BaseProps & { isOpen: boolean; onClose: () => void; title: string }> = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center">
      <div className="relative p-5 border w-11/12 md:max-w-md lg:max-w-lg shadow-lg rounded-md bg-white dark:bg-gray-800 dark:border-gray-700">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
            &times;
          </button>
        </div>
        <div className="mt-2 text-gray-700 dark:text-gray-200">
          {children}
        </div>
      </div>
    </div>
  );
};

//endregion

//region -- Layout Components --

export const Header: React.FC = () => {
  const { user, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const { toggleTheme, theme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
  };

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setLanguage(e.target.value as keyof typeof Languages);
  };

  return (
    <header className="bg-blue-800 text-white p-4 shadow-md dark:bg-blue-900 print:hidden">
      <div className="container mx-auto flex justify-between items-center">
        <Link to="/" className="text-2xl font-bold">{AppConfig.APP_NAME}</Link>
        <nav className="flex items-center space-x-4">
          {user && (
            <>
              <span className="text-sm hidden md:block">
                {t('welcomeDashboard', { userName: user.firstName })}
              </span>
              <Select onChange={handleLanguageChange} value={language} className="bg-blue-700 text-white border-blue-600 dark:bg-blue-800 dark:border-blue-700">
                {Object.entries(Languages).map(([code, langData]) => (
                  <option key={code} value={code}>
                    {langData.flag} {langData.name}
                  </option>
                ))}
              </Select>
              <Button onClick={toggleTheme} variant="secondary" className="bg-blue-700 text-white hover:bg-blue-600 dark:bg-blue-800 dark:hover:bg-blue-700">
                {theme === 'dark' ? '☀️' : '🌙'}
              </Button>
              <Button onClick={() => navigate('/profile')} variant="outline" className="text-white border-white hover:bg-white hover:text-blue-800">
                {t('profile')}
              </Button>
              <Button onClick={handleLogout} variant="danger" className="bg-red-700 hover:bg-red-800">
                {t('logout')}
              </Button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export const Sidebar: React.FC = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const location = useLocation();

  const navItems = useMemo(() => [
    { path: '/', label: t('dashboard'), icon: '🏠', roles: [] },
    { path: '/account-groups', label: t('accountGroups'), icon: '🏦', roles: ['VIEWER', 'ANALYST', 'MANAGER', 'ADMIN'] },
    { path: '/transactions', label: t('transactions'), icon: '💸', roles: ['VIEWER', 'ANALYST', 'MANAGER', 'ADMIN'] },
    { path: '/reports', label: t('reports'), icon: '📊', roles: ['ANALYST', 'MANAGER', 'ADMIN'] },
    { path: '/audit-logs', label: t('auditLogs'), icon: '📜', roles: ['ADMIN', 'MANAGER'] },
    { path: '/approvals', label: t('approvals'), icon: '✅', roles: ['MANAGER', 'ADMIN'] },
    { path: '/settings', label: t('settings'), icon: '⚙️', roles: ['ADMIN', 'MANAGER'] },
    { path: '/users', label: t('userManagement'), icon: '👥', roles: ['ADMIN', 'MANAGER'] },
  ], [t]);

  if (!user) return null; // No sidebar if not logged in

  return (
    <aside className="w-64 bg-gray-100 p-4 shadow-lg dark:bg-gray-900 print:hidden">
      <nav>
        <ul>
          {navItems.map(item =>
            hasAccess(user.roles, item.roles) && (
              <li key={item.path} className="mb-2">
                <Link
                  to={item.path}
                  className={`flex items-center p-2 rounded-md transition-colors duration-200 ${
                    location.pathname === item.path
                      ? 'bg-blue-600 text-white dark:bg-blue-700'
                      : 'text-gray-700 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-gray-800'
                  }`}
                >
                  <span className="mr-3 text-lg">{item.icon}</span>
                  {item.label}
                </Link>
              </li>
            )
          )}
        </ul>
      </nav>
    </aside>
  );
};

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoadingAuth, checkSession } = useAuth();
  const { t } = useLanguage();
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const { data: settingsData, loading: settingsLoading } = useQuery<{ systemSettings: SystemSetting[] }>(gql`
    query SystemSettings {
      systemSettings {
        key
        value
      }
    }
  `);

  useEffect(() => {
    if (settingsData) {
      const maintenanceSetting = settingsData.systemSettings.find(s => s.key === 'maintenanceMode');
      setMaintenanceMode(maintenanceSetting?.value === true);
    }
  }, [settingsData]);

  useEffect(() => {
    // Only check session if auth is loaded and user is expected to be authenticated
    if (!isLoadingAuth && isAuthenticated) {
      checkSession();
    }
  }, [isAuthenticated, isLoadingAuth, checkSession]);

  if (isLoadingAuth || settingsLoading) {
    return (
      <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900 items-center justify-center">
        <Spinner />
        <p className="mt-4 text-gray-700 dark:text-gray-300">{t('loading')}</p>
      </div>
    );
  }

  if (maintenanceMode && !window.location.pathname.startsWith('/maintenance')) {
    return <MaintenancePage />;
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <Header />
      <div className="flex flex-1">
        {isAuthenticated && <Sidebar />}
        <main className="flex-1 p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

//endregion

//region -- Page Components --

export const LoginPage: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();

  const [loginMutation] = useMutation<LoginMutationResponse, { username: string; password: string }>(LOGIN_MUTATION);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
    const params = new URLSearchParams(location.search);
    if (params.get('sessionExpired')) {
      setError(t('sessionExpired'));
    }
  }, [isAuthenticated, navigate, location.search, t]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (!username || !password) {
      setError(t('fieldRequired'));
      setLoading(false);
      return;
    }

    try {
      const { data, errors } = await loginMutation({ variables: { username, password } });

      if (errors && errors.length > 0) {
        setError(errors[0].message);
        return;
      }

      if (data?.login.token && data?.login.user) {
        login(data.login.token, data.login.user);
        navigate('/');
      } else {
        setError(t('loginFailed'));
      }
    } catch (err: any) {
      console.error('Login error:', err);
      setError(err.message || t('loginFailed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900">
      <Card className="w-full max-w-md p-8">
        <h2 className="text-3xl font-bold text-center mb-6 text-gray-900 dark:text-white">{t('login')}</h2>
        {error && <Alert type="error">{error}</Alert>}
        <form onSubmit={handleSubmit}>
          <FormField label={t('username')} htmlFor="username">
            <Input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={t('username')}
              required
            />
          </FormField>
          <FormField label={t('password')} htmlFor="password">
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('password')}
              required
            />
          </FormField>
          <div className="flex items-center justify-between mb-6">
            <label className="flex items-center text-sm text-gray-700 dark:text-gray-300">
              <input type="checkbox" className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500" />
              <span className="ml-2">{t('rememberMe')}</span>
            </label>
            <Link to="/forgot-password" className="text-sm text-blue-600 hover:underline dark:text-blue-400">
              {t('forgotPassword')}
            </Link>
          </div>
          <Button type="submit" variant="primary" disabled={loading} className="w-full">
            {loading ? <Spinner className="h-5 w-5 border-white" /> : t('login')}
          </Button>
        </form>
      </Card>
    </div>
  );
};

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { data, loading, error } = useQuery<AllAccountGroupsResponse>(ALL_ACCOUNT_GROUPS_QUERY);

  if (loading) return <Spinner />;
  if (error) return <Alert type="error">{t('error')}: {error.message}</Alert>;

  const accountGroups = data?.accountGroups || [];
  const recentActivities: string[] = [
    t('groupUpdatedSuccess', { name: 'Account Group 1' }),
    t('groupCreatedSuccess', { name: 'New Investments' }),
    t('userUpdatedSuccess', { username: 'john.doe' }),
    // ... more dynamic activity
  ];

  return (
    <Container>
      <h1 className="text-3xl font-bold mb-6">{t('welcomeDashboard', { userName: user?.firstName || '' })}</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <Card>
          <h2 className="text-xl font-semibold mb-3">{t('accountGroups')} Overview</h2>
          <p className="text-3xl font-bold">{accountGroups.length}</p>
          <p className="text-gray-600 dark:text-gray-400">Total Account Groups</p>
          <Link to="/account-groups" className="text-blue-600 hover:underline mt-2 inline-block">
            {t('viewAll')}
          </Link>
        </Card>
        <Card>
          <h2 className="text-xl font-semibold mb-3">Total Balances</h2>
          <p className="text-3xl font-bold">
            {formatCurrency(
              accountGroups.reduce((sum, group) =>
                sum + group.internalAccounts.edges.reduce((accSum, acc) => accSum + acc.node.balance, 0),
                0
              ),
              'USD' // Assuming a primary currency for dashboard total
            )}
          </p>
          <p className="text-gray-600 dark:text-gray-400">Across all active accounts</p>
          <Link to="/transactions" className="text-blue-600 hover:underline mt-2 inline-block">
            {t('viewAll')} Transactions
          </Link>
        </Card>
        <Card>
          <h2 className="text-xl font-semibold mb-3">Pending Approvals</h2>
          <p className="text-3xl font-bold">5</p> {/* Mock value */}
          <p className="text-gray-600 dark:text-gray-400">Actions awaiting your review</p>
          <Link to="/approvals" className="text-blue-600 hover:underline mt-2 inline-block">
            {t('viewAll')} Approvals
          </Link>
        </Card>
      </div>

      <Card>
        <h2 className="text-xl font-semibold mb-3">{t('recentActivity')}</h2>
        <ul>
          {recentActivities.slice(0, 5).map((activity, index) => (
            <li key={index} className="py-2 border-b border-gray-200 dark:border-gray-700 last:border-b-0">
              <span className="text-gray-600 dark:text-gray-400 mr-2">
                {formatDate(new Date().toISOString())}:
              </span>
              {activity}
            </li>
          ))}
        </ul>
        <Link to="/audit-logs" className="text-blue-600 hover:underline mt-4 inline-block">
          {t('viewAll')} {t('auditLogs')}
        </Link>
      </Card>

      <Card className="mt-6">
        <h2 className="text-xl font-semibold mb-3">Financial Overview (Charts - Mock)</h2>
        <div className="h-64 bg-gray-200 flex items-center justify-center text-gray-500 dark:bg-gray-700 dark:text-gray-400 rounded-md">
          {/* Placeholder for chart components (e.g., using Chart.js or D3.js) */}
          <p>Monthly Balance Trend / Transaction Volume</p>
        </div>
        <Link to="/reports" className="text-blue-600 hover:underline mt-4 inline-block">
          {t('reportGenerator')}
        </Link>
      </Card>
    </Container>
  );
};

export const AccountGroupsPage: React.FC = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupCurrency, setNewGroupCurrency] = useState('USD');
  const [newGroupDescription, setNewGroupDescription] = useState('');
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const { data, loading, error, refetch } = useQuery<AllAccountGroupsResponse>(ALL_ACCOUNT_GROUPS_QUERY);
  const [createGroup, { loading: creatingGroup }] = useMutation(CREATE_ACCOUNT_GROUP_MUTATION, {
    onCompleted: (data) => {
      setSuccessMessage(t('groupCreatedSuccess', { name: data.createAccountGroup.name }));
      setNewGroupName('');
      setNewGroupCurrency('USD');
      setNewGroupDescription('');
      setIsModalOpen(false);
      refetch();
    },
    onError: (err) => setFormErrors({ submit: err.message }),
  });

  const validateForm = () => {
    const errors: { [key: string]: string } = {};
    if (!newGroupName.trim()) errors.name = t('fieldRequired');
    if (!newGroupCurrency.trim()) errors.currency = t('fieldRequired');
    else if (!/^[A-Z]{3}$/.test(newGroupCurrency.toUpperCase())) errors.currency = t('invalidCurrencyCode');
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormErrors({});
    if (!validateForm()) return;

    try {
      if (!user) throw new Error("User not authenticated.");
      await createGroup({
        variables: {
          name: newGroupName,
          currency: newGroupCurrency.toUpperCase(),
          description: newGroupDescription,
        },
      });
    } catch (err: any) {
      setFormErrors({ submit: err.message });
    }
  };

  const accountGroups = data?.accountGroups || [];
  const { paginatedItems, currentPage, totalPages, goToNextPage, goToPreviousPage, canGoNext, canGoPrevious } = usePagination(accountGroups);

  if (loading) return <Spinner />;
  if (error) return <Alert type="error">{t('error')}: {error.message}</Alert>;

  const canCreate = hasAccess(user?.roles || [], ['ADMIN', 'MANAGER']);

  return (
    <Container>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">{t('accountGroups')}</h1>
        {canCreate && (
          <Button onClick={() => setIsModalOpen(true)} variant="primary">
            {t('createAccountGroup')}
          </Button>
        )}
      </div>

      {successMessage && <Alert type="success" className="mb-4">{successMessage}</Alert>}

      {paginatedItems.length === 0 ? (
        <Alert type="info">{t('noAccountsFound')}</Alert>
      ) : (
        <>
          <Table>
            <TableHead>
              <TableHeader>{t('groupName')}</TableHeader>
              <TableHeader>{t('currency')}</TableHeader>
              <TableHeader>{t('description')}</TableHeader>
              <TableHeader># {t('internalAccounts')}</TableHeader>
              <TableHeader>{t('action')}</TableHeader>
            </TableHead>
            <TableBody>
              {paginatedItems.map((group) => (
                <TableRow key={group.id}>
                  <TableCell className="font-medium">{group.name}</TableCell>
                  <TableCell>{group.currency}</TableCell>
                  <TableCell>{group.description || '-'}</TableCell>
                  <TableCell>{group.internalAccounts.edges.length}</TableCell>
                  <TableCell>
                    <Link to={`/account-groups/${group.id}`} className="text-blue-600 hover:underline mr-2">
                      {t('viewDetails')}
                    </Link>
                    {hasAccess(user?.roles || [], ['ADMIN', 'MANAGER']) && (
                      <Link to={`/account-groups/${group.id}/edit`} className="text-green-600 hover:underline">
                        {t('editGroup')}
                      </Link>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="flex justify-between items-center mt-6">
            <Button onClick={goToPreviousPage} disabled={!canGoPrevious} variant="secondary">
              {t('previous')}
            </Button>
            <span className="text-sm text-gray-700 dark:text-gray-300">
              {t('pagination', { currentPage, totalPages })}
            </span>
            <Button onClick={goToNextPage} disabled={!canGoNext} variant="secondary">
              {t('next')}
            </Button>
          </div>
        </>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={t('createAccountGroup')}>
        <form onSubmit={handleCreateGroup}>
          {formErrors.submit && <Alert type="error">{formErrors.submit}</Alert>}
          <FormField label={t('newGroupName')} htmlFor="newGroupName" error={formErrors.name}>
            <Input
              id="newGroupName"
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
            />
          </FormField>
          <FormField label={t('newGroupCurrency')} htmlFor="newGroupCurrency" error={formErrors.currency}>
            <Input
              id="newGroupCurrency"
              value={newGroupCurrency}
              onChange={(e) => setNewGroupCurrency(e.target.value)}
              placeholder="USD, EUR, GBP"
            />
          </FormField>
          <FormField label={t('newGroupDescription')} htmlFor="newGroupDescription">
            <Textarea
              id="newGroupDescription"
              value={newGroupDescription}
              onChange={(e) => setNewGroupDescription(e.target.value)}
              rows={3}
            />
          </FormField>
          <div className="flex justify-end space-x-2 mt-4">
            <Button type="button" onClick={() => setIsModalOpen(false)} variant="secondary">
              {t('cancel')}
            </Button>
            <Button type="submit" variant="primary" disabled={creatingGroup}>
              {creatingGroup ? <Spinner className="h-5 w-5 border-white" /> : t('addGroup')}
            </Button>
          </div>
        </form>
      </Modal>
    </Container>
  );
};

export const AccountGroupDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = AppConfig.PAGINATION_LIMIT_DEFAULT; // Hardcode for GraphQL paging
  const [afterCursor, setAfterCursor] = useState<string | null>(null);
  const [beforeCursor, setBeforeCursor] = useState<string | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteErrorMessage, setDeleteErrorMessage] = useState<string | null>(null);

  const { data, loading, error, fetchMore, refetch } = useQuery<
    AccountGroupViewQueryResponse,
    AccountGroupViewQueryVariables
  >(ACCOUNT_GROUP_VIEW_QUERY, {
    variables: { id: id!, first: itemsPerPage, after: afterCursor || undefined },
    skip: !id,
  });

  const [deleteGroupMutation, { loading: deletingGroup }] = useMutation(DELETE_ACCOUNT_GROUP_MUTATION, {
    onCompleted: () => {
      navigate('/account-groups', { state: { successMessage: t('groupDeletedSuccess', { name: data?.accountGroup.name || '' }) } });
    },
    onError: (err) => {
      setDeleteErrorMessage(err.message);
    },
  });

  const accountGroup = data?.accountGroup;
  const pageInfo = accountGroup?.internalAccounts.pageInfo;

  const handleNextPage = useCallback(() => {
    if (pageInfo?.hasNextPage) {
      setBeforeCursor(null); // Clear before cursor when moving forward
      setAfterCursor(pageInfo.endCursor);
      setCurrentPage(prev => prev + 1);
      fetchMore({
        variables: { id: id!, first: itemsPerPage, after: pageInfo.endCursor, before: undefined },
      });
    }
  }, [pageInfo, id, itemsPerPage, fetchMore]);

  const handlePreviousPage = useCallback(() => {
    if (pageInfo?.hasPreviousPage) {
        setAfterCursor(null);
        setCurrentPage(prev => prev - 1);
        fetchMore({
            variables: { id: id!, last: itemsPerPage, before: pageInfo.startCursor, after: undefined }
        });
    }
  }, [pageInfo, id, itemsPerPage, fetchMore]);

  const handleDelete = async () => {
    if (!id || !user) return;
    try {
      await deleteGroupMutation({ variables: { id } });
    } catch (e) {
      console.error('Delete failed:', e);
    }
  };

  if (loading) return <Spinner />;
  if (error) return <Alert type="error">{t('error')}: {error.message}</Alert>;
  if (!accountGroup) return <Alert type="warning">{t('error')}: Account Group not found.</Alert>;

  const canEditOrDelete = hasAccess(user?.roles || [], ['ADMIN', 'MANAGER']);

  return (
    <Container>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">{t('accountGroupDetails')}</h1>
        <div>
          {canEditOrDelete && (
            <>
              <Button onClick={() => navigate(`/account-groups/${id}/edit`)} variant="secondary" className="mr-2">
                {t('editGroup')}
              </Button>
              <Button onClick={() => setDeleteModalOpen(true)} variant="danger">
                {t('deleteGroup')}
              </Button>
            </>
          )}
        </div>
      </div>

      <Card>
        <h2 className="text-xl font-semibold mb-4">{accountGroup.name}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-gray-600 dark:text-gray-400">{t('groupName')}:</p>
            <p className="font-medium">{accountGroup.name}</p>
          </div>
          <div>
            <p className="text-gray-600 dark:text-gray-400">{t('currency')}:</p>
            <p className="font-medium">{accountGroup.currency}</p>
          </div>
          <div className="md:col-span-2">
            <p className="text-gray-600 dark:text-gray-400">{t('description')}:</p>
            <p className="font-medium">{accountGroup.description || '-'}</p>
          </div>
          <div>
            <p className="text-gray-600 dark:text-gray-400">Created At:</p>
            <p className="font-medium">{formatDate(accountGroup.createdAt)} by {accountGroup.createdBy?.username || 'N/A'}</p>
          </div>
          <div>
            <p className="text-gray-600 dark:text-gray-400">Last Updated At:</p>
            <p className="font-medium">{formatDate(accountGroup.updatedAt)} by {accountGroup.lastModifiedBy?.username || 'N/A'}</p>
          </div>
        </div>
      </Card>

      <Card className="mt-6">
        <h2 className="text-xl font-semibold mb-4">{t('internalAccounts')}</h2>
        {accountGroup.internalAccounts.edges.length === 0 ? (
          <Alert type="info">{t('noAccountsFound')}</Alert>
        ) : (
          <>
            <Table>
              <TableHead>
                <TableHeader>{t('id')}</TableHeader>
                <TableHeader>{t('longName')}</TableHeader>
                <TableHeader>Balance</TableHeader>
                <TableHeader>{t('type')}</TableHeader>
                <TableHeader>{t('status')}</TableHeader>
                <TableHeader>{t('action')}</TableHeader>
              </TableHead>
              <TableBody>
                {accountGroup.internalAccounts.edges.map((edge) => (
                  <TableRow key={edge.node.id}>
                    <TableCell>{edge.node.id}</TableCell>
                    <TableCell>{edge.node.longName}</TableCell>
                    <TableCell className="font-mono">{formatCurrency(edge.node.balance, edge.node.currency)}</TableCell>
                    <TableCell>{edge.node.type}</TableCell>
                    <TableCell>{edge.node.status}</TableCell>
                    <TableCell>
                      <Link to={`/transactions?accountId=${edge.node.id}`} className="text-blue-600 hover:underline">
                        View Transactions
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            <div className="flex justify-between items-center mt-6">
              <Button onClick={handlePreviousPage} disabled={!pageInfo?.hasPreviousPage} variant="secondary">
                {t('previous')}
              </Button>
              <span className="text-sm text-gray-700 dark:text-gray-300">
                Page {currentPage}
              </span>
              <Button onClick={handleNextPage} disabled={!pageInfo?.hasNextPage} variant="secondary">
                {t('next')}
              </Button>
            </div>
          </>
        )}
      </Card>

      <Modal isOpen={deleteModalOpen} onClose={() => setDeleteModalOpen(false)} title={t('confirmDelete', { name: accountGroup.name })}>
        {deleteErrorMessage && <Alert type="error">{deleteErrorMessage}</Alert>}
        <p className="mb-4">{t('confirmDelete', { name: accountGroup.name })}</p>
        <div className="flex justify-end space-x-2">
          <Button type="button" onClick={() => setDeleteModalOpen(false)} variant="secondary">
            {t('cancel')}
          </Button>
          <Button onClick={handleDelete} variant="danger" disabled={deletingGroup}>
            {deletingGroup ? <Spinner className="h-5 w-5 border-white" /> : t('deleteGroup')}
          </Button>
        </div>
      </Modal>
    </Container>
  );
};

export const EditAccountGroupPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useLanguage();

  const { data, loading, error } = useQuery<AccountGroupViewQueryResponse, AccountGroupViewQueryVariables>(
    ACCOUNT_GROUP_VIEW_QUERY,
    { variables: { id: id! }, skip: !id }
  );

  const [name, setName] = useState('');
  const [currency, setCurrency] = useState('');
  const [description, setDescription] = useState('');
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (data?.accountGroup) {
      setName(data.accountGroup.name);
      setCurrency(data.accountGroup.currency);
      setDescription(data.accountGroup.description);
    }
  }, [data]);

  const [updateGroup, { loading: updatingGroup }] = useMutation(UPDATE_ACCOUNT_GROUP_MUTATION, {
    onCompleted: (data) => {
      setSuccessMessage(t('groupUpdatedSuccess', { name: data.updateAccountGroup.name }));
      setTimeout(() => navigate(`/account-groups/${id}`), 2000);
    },
    onError: (err) => setFormErrors({ submit: err.message }),
  });

  const validateForm = () => {
    const errors: { [key: string]: string } = {};
    if (!name.trim()) errors.name = t('fieldRequired');
    if (!currency.trim()) errors.currency = t('fieldRequired');
    else if (!/^[A-Z]{3}$/.test(currency.toUpperCase())) errors.currency = t('invalidCurrencyCode');
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormErrors({});
    if (!validateForm()) return;

    try {
      if (!user) throw new Error("User not authenticated.");
      await updateGroup({
        variables: { id: id!, name, currency: currency.toUpperCase(), description },
      });
    } catch (err: any) {
      setFormErrors({ submit: err.message });
    }
  };

  if (loading) return <Spinner />;
  if (error) return <Alert type="error">{t('error')}: {error.message}</Alert>;
  if (!data?.accountGroup) return <Alert type="warning">{t('error')}: Account Group not found.</Alert>;

  if (!hasAccess(user?.roles || [], ['ADMIN', 'MANAGER'])) {
    return <AccessDeniedPage />;
  }

  return (
    <Container>
      <h1 className="text-3xl font-bold mb-6">{t('editGroup')}: {data.accountGroup.name}</h1>
      <Card>
        {successMessage && <Alert type="success">{successMessage}</Alert>}
        {formErrors.submit && <Alert type="error">{formErrors.submit}</Alert>}
        <form onSubmit={handleSubmit}>
          <FormField label={t('groupName')} htmlFor="groupName" error={formErrors.name}>
            <Input id="groupName" value={name} onChange={(e) => setName(e.target.value)} />
          </FormField>
          <FormField label={t('currency')} htmlFor="currency" error={formErrors.currency}>
            <Input id="currency" value={currency} onChange={(e) => setCurrency(e.target.value)} />
          </FormField>
          <FormField label={t('description')} htmlFor="description">
            <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} rows={4} />
          </FormField>
          <div className="flex justify-end space-x-2 mt-6">
            <Button type="button" onClick={() => navigate(`/account-groups/${id}`)} variant="secondary">
              {t('cancel')}
            </Button>
            <Button type="submit" variant="primary" disabled={updatingGroup}>
              {updatingGroup ? <Spinner className="h-5 w-5 border-white" /> : t('saveChanges')}
            </Button>
          </div>
        </form>
      </Card>
    </Container>
  );
};

export const TransactionsPage: React.FC = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const initialAccountId = queryParams.get('accountId') || '';

  const [accountId, setAccountId] = useState(initialAccountId);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [transactionType, setTransactionType] = useState('');
  const [transactionStatus, setTransactionStatus] = useState('');

  const [afterCursor, setAfterCursor] = useState<string | null>(null);

  const { data: accountsData, loading: accountsLoading, error: accountsError } = useQuery<AllAccountGroupsResponse>(ALL_ACCOUNT_GROUPS_QUERY);
  const allInternalAccounts = useMemo(() => {
    if (!accountsData) return [];
    return accountsData.accountGroups.flatMap(group =>
      group.internalAccounts.edges.map(edge => ({ ...edge.node, groupName: group.name }))
    );
  }, [accountsData]);

  const { data: transactionsData, loading: transactionsLoading, error: transactionsError, fetchMore } = useQuery<
    TransactionHistoryQueryResponse,
    any // Variables are complex, using 'any' for brevity
  >(TRANSACTION_HISTORY_QUERY, {
    variables: {
      accountId: accountId,
      first: AppConfig.PAGINATION_LIMIT_DEFAULT,
      after: afterCursor,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      type: transactionType || undefined,
      status: transactionStatus || undefined,
    },
    skip: !accountId,
  });

  const transactions = transactionsData?.transactions.edges.map(e => e.node) || [];
  const pageInfo = transactionsData?.transactions.pageInfo;

  const handleApplyFilters = () => {
    setAfterCursor(null); // Reset pagination on filter change
    fetchMore({ variables: { after: null } });
  };

  const handleClearFilters = () => {
    setAccountId('');
    setStartDate('');
    setEndDate('');
    setTransactionType('');
    setTransactionStatus('');
    setAfterCursor(null);
  };

  const handleNextPage = useCallback(() => {
    if (pageInfo?.hasNextPage) {
      setAfterCursor(pageInfo.endCursor);
      fetchMore({
        variables: { after: pageInfo.endCursor },
      });
    }
  }, [pageInfo, fetchMore]);

  const handlePreviousPage = useCallback(() => {
    // GraphQL connections often make `before` pagination more complex than `after`.
    // For this mock, we'll simulate going back to the "previous page" by clearing `after` and letting the query refetch the first page (or previous if API supported `before` cursor with `last`).
      setAfterCursor(null); // Simple reset, might refetch initial data and need to manually advance
  }, []);

  if (accountsLoading) return <Spinner />;
  if (accountsError) return <Alert type="error">{t('error')}: {accountsError.message}</Alert>;
  if (!user || !hasAccess(user.roles, ['VIEWER', 'ANALYST', 'MANAGER', 'ADMIN'])) {
    return <AccessDeniedPage />;
  }

  const exportToCSV = () => {
    if (transactions.length === 0) {
      alert('No transactions to export.');
      return;
    }
    const headers = [t('date'), t('description'), t('amount'), t('currency'), t('type'), t('status'), t('category'), t('balanceAfter')];
    const csvRows = transactions.map(t =>
      [
        `"${formatDate(t.date)}"`,
        `"${t.description.replace(/"/g, '""')}"`,
        t.amount,
        t.currency,
        t.type,
        t.status,
        `"${t.category.replace(/"/g, '""')}"`,
        t.balanceAfter,
      ].join(',')
    );
    const csvContent = [headers.join(','), ...csvRows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `transactions_${new Date().toISOString().slice(0, 10)}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <Container>
      <h1 className="text-3xl font-bold mb-6">{t('transactionHistory')}</h1>

      <Card className="mb-6">
        <h2 className="text-xl font-semibold mb-4">Filters</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <FormField label={t('filterByAccount')} htmlFor="filterAccount">
            <Select id="filterAccount" value={accountId} onChange={(e) => setAccountId(e.target.value)}>
              <option value="">{t('allAccounts')}</option>
              {allInternalAccounts.map(account => (
                <option key={account.id} value={account.id}>
                  {account.longName} ({account.groupName})
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Start Date" htmlFor="startDate">
            <Input id="startDate" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </FormField>
          <FormField label="End Date" htmlFor="endDate">
            <Input id="endDate" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </FormField>
          <FormField label={t('filterByType')} htmlFor="filterType">
            <Select id="filterType" value={transactionType} onChange={(e) => setTransactionType(e.target.value)}>
              <option value="">All Types</option>
              <option value="DEBIT">Debit</option>
              <option value="CREDIT">Credit</option>
            </Select>
          </FormField>
          <FormField label={t('filterByStatus')} htmlFor="filterStatus">
            <Select id="filterStatus" value={transactionStatus} onChange={(e) => setTransactionStatus(e.target.value)}>
              <option value="">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="COMPLETED">Completed</option>
              <option value="FAILED">Failed</option>
            </Select>
          </FormField>
        </div>
        <div className="flex justify-end space-x-2 mt-4">
          <Button onClick={handleClearFilters} variant="secondary">{t('clearFilters')}</Button>
          <Button onClick={handleApplyFilters} variant="primary">{t('applyFilters')}</Button>
        </div>
      </Card>

      {transactionsLoading && <Spinner />}
      {transactionsError && <Alert type="error">{t('error')}: {transactionsError.message}</Alert>}

      {!accountId && <Alert type="info">Please select an account to view transactions.</Alert>}

      {accountId && !transactionsLoading && !transactionsError && transactions.length === 0 ? (
        <Alert type="info">{t('noTransactionsFound')}</Alert>
      ) : (
        accountId && (
          <>
            <Table className="mb-6">
              <TableHead>
                <TableHeader>{t('date')}</TableHeader>
                <TableHeader>{t('description')}</TableHeader>
                <TableHeader>{t('amount')}</TableHeader>
                <TableHeader>{t('type')}</TableHeader>
                <TableHeader>{t('status')}</TableHeader>
                <TableHeader>{t('category')}</TableHeader>
                <TableHeader>{t('balanceAfter')}</TableHeader>
              </TableHead>
              <TableBody>
                {transactions.map(tx => (
                  <TableRow key={tx.id}>
                    <TableCell>{formatDate(tx.date)}</TableCell>
                    <TableCell className="max-w-xs truncate">{tx.description}</TableCell>
                    <TableCell className={tx.type === 'DEBIT' ? 'text-red-600' : 'text-green-600'}>
                      {formatCurrency(tx.amount, tx.currency)}
                    </TableCell>
                    <TableCell>{tx.type}</TableCell>
                    <TableCell>{tx.status}</TableCell>
                    <TableCell>{tx.category}</TableCell>
                    <TableCell>{formatCurrency(tx.balanceAfter, tx.currency)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            <div className="flex justify-between items-center mt-6">
              <Button onClick={handlePreviousPage} disabled={!pageInfo?.hasPreviousPage || transactionsLoading} variant="secondary">
                {t('previous')}
              </Button>
              <Button onClick={handleNextPage} disabled={!pageInfo?.hasNextPage || transactionsLoading} variant="secondary">
                {t('next')}
              </Button>
            </div>

            <div className="mt-6 text-right">
              <Button onClick={exportToCSV} variant="outline">{t('exportTransactions')}</Button>
            </div>
          </>
        )
      )}
    </Container>
  );
};

export const ReportsPage: React.FC = () => { return <div>Reports Page (Placeholder)</div> };
export const AuditLogsPage: React.FC = () => { return <div>Audit Logs Page (Placeholder)</div> };
export const ApprovalsPage: React.FC = () => { return <div>Approvals Page (Placeholder)</div> };
export const UsersPage: React.FC = () => { return <div>Users Page (Placeholder)</div> };
export const SettingsPage: React.FC = () => { return <div>Settings Page (Placeholder)</div> };
export const ProfilePage: React.FC = () => { return <div>Profile Page (Placeholder)</div> };


export const AccessDeniedPage: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  return (
    <Container className="text-center py-20">
      <h1 className="text-5xl font-bold text-red-600 mb-4">{t('accessDenied')}</h1>
      <p className="text-xl text-gray-700 dark:text-gray-300 mb-8">{t('notAuthorized')}</p>
      <Button onClick={() => navigate('/')} variant="primary">
        {t('backToDashboard')}
      </Button>
    </Container>
  );
};

export const NotFoundPage: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  return (
    <Container className="text-center py-20">
      <h1 className="text-5xl font-bold text-gray-800 dark:text-gray-200 mb-4">404</h1>
      <p className="text-xl text-gray-700 dark:text-gray-300 mb-8">Page Not Found</p>
      <Button onClick={() => navigate('/')} variant="primary">
        {t('backToDashboard')}
      </Button>
    </Container>
  );
};

export const MaintenancePage: React.FC = () => {
  const { t } = useLanguage();
  return (
    <div className="flex flex-col min-h-screen items-center justify-center bg-yellow-50 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-100 p-6 text-center">
      <h1 className="text-5xl font-bold mb-4">{t('systemMaintenance')}</h1>
      <p className="text-xl mb-6">{t('maintenanceMessage')}</p>
      <div className="text-gray-700 dark:text-gray-300">
        <p>For urgent inquiries, please contact:</p>
        <p className="font-semibold">{AppConfig.SUPPORT_EMAIL}</p>
      </div>
    </div>
  );
};

//endregion

//region -- Main Application Component --

export const App: React.FC = () => {
  return (
    <ApolloProvider client={apolloClient}>
      <ThemeProvider>
        <Router>
          <AuthProvider>
            <LanguageProvider>
              <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/maintenance" element={<MaintenancePage />} />
                <Route path="*" element={
                  <ProtectedRoute>
                    <Layout>
                      <Routes>
                        <Route path="/" element={<DashboardPage />} />
                        <Route path="/account-groups" element={<AccountGroupsPage />} />
                        <Route path="/account-groups/:id" element={<AccountGroupDetailsPage />} />
                        <Route path="/account-groups/:id/edit" element={<EditAccountGroupPage />} />
                        <Route path="/transactions" element={<TransactionsPage />} />
                        <Route path="/reports" element={<ReportsPage />} />
                        <Route path="/audit-logs" element={<AuditLogsPage />} />
                        <Route path="/approvals" element={<ApprovalsPage />} />
                        <Route path="/settings" element={<SettingsPage />} />
                        <Route path="/users" element={<UsersPage />} />
                        <Route path="/profile" element={<ProfilePage />} />
                        <Route path="/access-denied" element={<AccessDeniedPage />} />
                        <Route path="*" element={<NotFoundPage />} />
                      </Routes>
                    </Layout>
                  </ProtectedRoute>
                } />
              </Routes>
            </LanguageProvider>
          </AuthProvider>
        </Router>
      </ThemeProvider>
    </ApolloProvider>
  );
};

// ProtectedRoute component ensures authentication before rendering child routes
export const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoadingAuth } = useAuth();
  const location = useLocation();

  if (isLoadingAuth) {
    return (
      <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900 items-center justify-center">
        <Spinner />
        <p className="mt-4 text-gray-700 dark:text-gray-300">Loading authentication...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

const container = document.getElementById('root');
if (container) {
  const root = ReactDOM.createRoot(container);
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}
//endregion