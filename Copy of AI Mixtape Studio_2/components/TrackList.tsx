
import { FunctionComponent } from 'react';
import type { Track } from '../types';
import { TrackItem } from './TrackItem';
import { MusicNoteIcon } from './icons'; // Assuming you have a generic list/music icon

interface TrackListProps {
  tracks: Track[];
  onDeleteTrack: (trackId: string) => void;
}

export const TrackList: FunctionComponent<TrackListProps> = ({ tracks, onDeleteTrack }) => {
  if (tracks.length === 0) {
    return (
      <div className="p-4 rounded-lg ">
        <h3 className="text-xl font-semibold text-purple-300 mb-3 flex items-center">
          <MusicNoteIcon className="w-6 h-6 mr-2 text-purple-400" />
          My Mixtape
        </h3>
        <p className="text-center text-gray-400 py-10">
          Your mixtape is empty. Add some tracks using the tools on the left!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h3 className="text-2xl font-bold text-purple-300 mb-4 flex items-center sticky top-0 bg-gray-800 bg-opacity-80 backdrop-blur-sm py-3 z-10">
        <MusicNoteIcon className="w-7 h-7 mr-3 text-purple-400" />
        My Mixtape ({tracks.length})
      </h3>
      <ul className="space-y-4">
        {tracks.map((track, index) => (
          <TrackItem key={track.id} track={track} index={index} onDeleteTrack={onDeleteTrack} />
        ))}
      </ul>
    </div>
  );
};