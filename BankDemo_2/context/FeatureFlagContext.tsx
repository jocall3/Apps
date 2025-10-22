// context/FeatureFlagContext.tsx
import React, { createContext, useContext, ReactNode } from 'react';

interface IFeatureFlagContext {
    isFeatureEnabled: (featureName: string) => boolean;
}

const FeatureFlagContext = createContext<IFeatureFlagContext | undefined>(undefined);

export const FeatureFlagProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    // For this demo, all features are always enabled.
    // A real implementation would fetch flags from a service like LaunchDarkly.
    const isFeatureEnabled = (featureName: string) => {
        console.log(`Checking feature flag for: ${featureName} -> returning true`);
        return true;
    };

    return (
        <FeatureFlagContext.Provider value={{ isFeatureEnabled }}>
            {children}
        </FeatureFlagContext.Provider>
    );
};

export const useFeatureFlagContext = () => {
    const context = useContext(FeatureFlagContext);
    if (context === undefined) {
        // Return a default implementation if provider is not used
        return { isFeatureEnabled: () => true };
    }
    return context;
};
