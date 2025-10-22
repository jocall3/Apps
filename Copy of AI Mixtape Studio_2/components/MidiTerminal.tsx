
import { useState, useEffect, FunctionComponent } from 'react';
import { MIDI_TERMINAL_PLACEHOLDER } from '../constants';
import { TerminalIcon } from './icons';

interface MidiTerminalProps {
  onMidiUpdate: (midiText: string) => void;
  initialMidiText: string;
}

export const MidiTerminal: FunctionComponent<MidiTerminalProps> = ({ onMidiUpdate, initialMidiText }) => {
  const [code, setCode] = useState<string>(initialMidiText || MIDI_TERMINAL_PLACEHOLDER);

  useEffect(() => {
    // Sync local state `code` with `initialMidiText` from parent.
    // If `initialMidiText` is empty (e.g., after track creation and reset in App.tsx),
    // set local state to placeholder. Otherwise, use `initialMidiText`.
    if (initialMidiText === '' && code !== MIDI_TERMINAL_PLACEHOLDER) {
      setCode(MIDI_TERMINAL_PLACEHOLDER);
    } else if (initialMidiText && initialMidiText !== code) {
      setCode(initialMidiText);
    }
  }, [initialMidiText, code]); // Added code to dependency to handle external changes correctly

  const handleChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newCode = event.target.value;
    setCode(newCode);
    // Update parent only if the new code is not the placeholder,
    // or if it's being cleared to placeholder from a non-placeholder state.
    if (newCode !== MIDI_TERMINAL_PLACEHOLDER) {
        onMidiUpdate(newCode);
    } else { 
        // If user types placeholder or clears to it
        onMidiUpdate(''); // Signal clearing to parent
    }
  };
  
  const handleFocus = () => {
    if (code === MIDI_TERMINAL_PLACEHOLDER) {
      setCode('');
      // Parent is not updated yet, only on change or blur if different from placeholder
    }
  };

  const handleBlur = () => {
    if (code.trim() === '') {
      setCode(MIDI_TERMINAL_PLACEHOLDER);
      onMidiUpdate(''); // Signal parent that it's effectively empty/placeholder
    } else if (code !== MIDI_TERMINAL_PLACEHOLDER) {
      onMidiUpdate(code); // Ensure parent has latest non-placeholder text
    }
  };


  return (
    <div className="p-4 bg-gray-700 bg-opacity-50 rounded-lg shadow-lg flex flex-col h-full">
      <h3 className="text-xl font-semibold text-purple-300 mb-3 flex items-center">
        <TerminalIcon className="w-6 h-6 mr-2 text-purple-400" />
        MIDI Coder / Idea Pad
      </h3>
      <p className="text-xs text-gray-400 mb-2">
        Describe your musical ideas, chord progressions, or structure. This text can fuel AI lyric generation.
      </p>
      <textarea
        value={code}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        className="flex-grow w-full p-3 bg-gray-900 text-green-400 font-mono text-sm rounded-md border border-gray-600 focus:ring-1 focus:ring-purple-500 focus:border-purple-500 resize-none"
        rows={10}
      />
      <p className="text-xs text-gray-500 mt-2">
        This is a conceptual tool. No actual MIDI playback.
      </p>
    </div>
  );
};