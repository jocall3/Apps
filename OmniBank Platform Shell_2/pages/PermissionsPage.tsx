
import React, { useState, useEffect, useMemo } from 'react';
import {
    AUTHORIZATION_RESOURCE_FIELDS_FOR_API,
    AUTHORIZATION_RESOURCE_FIELDS_FOR_DASHBOARD,
    AuthorizationResourceAttributes
} from '../constants/permissions';
import { ShieldExclamationIcon } from '../components/icons';

type PermissionState = {
    [key: string]: string[];
};

// Helper to initialize state from the constant data
const initializeState = (attributes: AuthorizationResourceAttributes): PermissionState => {
    return Object.entries(attributes).reduce((acc, [key, value]) => {
        acc[key] = [...value.permits];
        return acc;
    }, {} as PermissionState);
};

// Helper to convert state back to the original structure for comparison or use
const convertToAttributes = (state: PermissionState, baseAttributes: AuthorizationResourceAttributes): AuthorizationResourceAttributes => {
     return Object.entries(baseAttributes).reduce((acc, [key, value]) => {
        acc[key] = {
            ...value,
            permits: state[key] || []
        };
        return acc;
    }, {} as AuthorizationResourceAttributes);
}


const PermissionsTable: React.FC<{
    title: string;
    permissions: PermissionState;
    baseAttributes: AuthorizationResourceAttributes;
    onPermissionChange: (resource: string, permit: string, isEnabled: boolean) => void;
}> = ({ title, permissions, baseAttributes, onPermissionChange }) => {
    const ALL_PERMITS = ['create', 'read', 'update', 'delete'];

    return (
        <div className="bg-surface p-6 rounded-lg border border-border">
            <h2 className="text-xl font-semibold text-text-main mb-4">{title}</h2>
            <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                    <thead className="bg-surface-2">
                        <tr>
                            <th scope="col" className="text-left font-semibold text-text-secondary p-3 w-2/5">Resource</th>
                            {ALL_PERMITS.map(permit => (
                                <th key={permit} scope="col" className="text-center font-semibold text-text-secondary p-3">
                                    {permit.charAt(0).toUpperCase() + permit.slice(1)}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {Object.keys(baseAttributes).sort().map(resourceKey => (
                            <tr key={resourceKey} className="hover:bg-surface-2/50">
                                <td className="p-3 font-medium text-text-main">
                                    {baseAttributes[resourceKey].resourceLabel}
                                    <span className="block text-xs text-text-secondary font-mono">{resourceKey}</span>
                                </td>
                                {ALL_PERMITS.map(permit => {
                                    const isAllowed = baseAttributes[resourceKey].permits.includes(permit);
                                    const isEnabled = permissions[resourceKey]?.includes(permit);

                                    return (
                                        <td key={permit} className="p-3 text-center">
                                            <input
                                                type="checkbox"
                                                className="h-5 w-5 rounded bg-surface-2 border-border text-primary focus:ring-primary focus:ring-offset-surface disabled:opacity-30 disabled:cursor-not-allowed"
                                                disabled={!isAllowed}
                                                checked={isEnabled}
                                                onChange={(e) => onPermissionChange(resourceKey, permit, e.target.checked)}
                                                aria-label={`${baseAttributes[resourceKey].resourceLabel} - ${permit}`}
                                            />
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};


const PermissionsPage: React.FC = () => {
    const [apiPermissions, setApiPermissions] = useState<PermissionState>(() => initializeState(AUTHORIZATION_RESOURCE_FIELDS_FOR_API));
    const [dashboardPermissions, setDashboardPermissions] = useState<PermissionState>(() => initializeState(AUTHORIZATION_RESOURCE_FIELDS_FOR_DASHBOARD));
    const [isDirty, setIsDirty] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    
    const originalApiState = useMemo(() => initializeState(AUTHORIZATION_RESOURCE_FIELDS_FOR_API), []);
    const originalDashboardState = useMemo(() => initializeState(AUTHORIZATION_RESOURCE_FIELDS_FOR_DASHBOARD), []);

    useEffect(() => {
        const apiChanged = JSON.stringify(apiPermissions) !== JSON.stringify(originalApiState);
        const dashboardChanged = JSON.stringify(dashboardPermissions) !== JSON.stringify(originalDashboardState);
        setIsDirty(apiChanged || dashboardChanged);
    }, [apiPermissions, dashboardPermissions, originalApiState, originalDashboardState]);


    const handlePermissionChange = (setter: React.Dispatch<React.SetStateAction<PermissionState>>) => (resource: string, permit: string, isEnabled: boolean) => {
        setter(prev => {
            const currentPermits = prev[resource] || [];
            const newPermits = isEnabled
                ? [...currentPermits, permit]
                : currentPermits.filter(p => p !== permit);
            return { ...prev, [resource]: [...new Set(newPermits)] };
        });
    };

    const handleSave = () => {
        console.log("Saving API Permissions:", apiPermissions);
        console.log("Saving Dashboard Permissions:", dashboardPermissions);
        // In a real app, you would send this to your backend.
        
        // After save, reset original state to current state
        Object.assign(originalApiState, apiPermissions);
        Object.assign(originalDashboardState, dashboardPermissions);
        
        setIsDirty(false);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
    };

    return (
        <div className="flex-1 flex flex-col bg-background overflow-y-auto">
             <header className="sticky top-0 bg-background/80 backdrop-blur-sm z-10 flex-shrink-0 flex items-center justify-between p-6 md:p-8 border-b border-border">
                <div>
                    <h1 className="text-3xl md:text-4xl font-bold text-text-main flex items-center gap-3">
                        <ShieldExclamationIcon className="w-10 h-10 text-primary" />
                        Permissions Management
                    </h1>
                    <p className="text-text-secondary mt-2">
                        Control user access for API and Dashboard resources.
                    </p>
                </div>
                 <div className="flex items-center gap-4">
                    {showSuccess && <div className="text-success text-sm transition-opacity duration-300">Changes saved successfully!</div>}
                    <button 
                        onClick={handleSave}
                        disabled={!isDirty}
                        className="bg-primary text-white px-6 py-2 rounded-md font-semibold disabled:bg-gray-600 disabled:cursor-not-allowed hover:bg-primary-hover transition-colors"
                    >
                        Save Changes
                    </button>
                </div>
            </header>
            <div className="p-6 md:p-8 space-y-8">
                <PermissionsTable
                    title="API Permissions"
                    permissions={apiPermissions}
                    baseAttributes={AUTHORIZATION_RESOURCE_FIELDS_FOR_API}
                    onPermissionChange={handlePermissionChange(setApiPermissions)}
                />
                <PermissionsTable
                    title="Dashboard Permissions"
                    permissions={dashboardPermissions}
                    baseAttributes={AUTHORIZATION_RESOURCE_FIELDS_FOR_DASHBOARD}
                    onPermissionChange={handlePermissionChange(setDashboardPermissions)}
                />
            </div>
        </div>
    );
};

export default PermissionsPage;
