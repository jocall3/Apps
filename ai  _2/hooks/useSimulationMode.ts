import { useCallback } from 'react';
import { useGlobalState } from '../contexts/GlobalStateContext';

// Fix: The file exported a non-existent hook. This implementation provides the
// correct `useSimulationMode` hook that interacts with the global state as expected
// by components like RealityToggle. The old `useRealityShifter` was based on a
// different, non-existent state structure and has been removed.

export const useSimulationMode = () => {
    const { state, dispatch } = useGlobalState();

    const toggleSimulationMode = useCallback(() => {
        dispatch({ type: 'TOGGLE_SIMULATION_MODE' });
    }, [dispatch]);

    return {
        isSimulationMode: state.isSimulationMode,
        toggleSimulationMode,
    };
};
