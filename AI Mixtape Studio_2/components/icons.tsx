
import { FunctionComponent, SVGProps } from 'react';

// Tailwind class compatible SVG props
interface IconSVGProps extends SVGProps<SVGSVGElement> {
  title?: string; // Explicitly include title for accessibility on custom icon components
}

export const RecordIcon: FunctionComponent<IconSVGProps> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25ZM12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12Z" clipRule="evenodd" />
  </svg>
);

export const StopIcon: FunctionComponent<IconSVGProps> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path fillRule="evenodd" d="M4.5 7.5a3 3 0 0 1 3-3h9a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3v-9Z" clipRule="evenodd" />
  </svg>
);

export const PlayIcon: FunctionComponent<IconSVGProps> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path fillRule="evenodd" d="M4.5 5.653c0-1.427 1.529-2.33 2.779-1.643l11.54 6.347c1.295.712 1.295 2.573 0 3.286L7.28 19.99c-1.25.687-2.779-.217-2.779-1.643V5.653Z" clipRule="evenodd" />
  </svg>
);

export const DownloadIcon: FunctionComponent<IconSVGProps> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
  </svg>
);

export const TrashIcon: FunctionComponent<IconSVGProps> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12.56 0c1.153 0 2.24.032 3.22.096M15 5.79 15 5.25a3 3 0 0 0-3-3h-3a3 3 0 0 0-3 3v.54M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
  </svg>
);

export const UploadIcon: FunctionComponent<IconSVGProps> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
  </svg>
);

export const SparklesIcon: FunctionComponent<IconSVGProps> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L1.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L25.5 5.25l-.813 2.846a4.5 4.5 0 0 0-3.09 3.09L18.25 12ZM18.25 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09L11.25 18.75l.813-2.846a4.5 4.5 0 0 0 3.09-3.09L18.25 12Z" />
  </svg>
);

export const MusicNoteIcon: FunctionComponent<IconSVGProps> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M12 3v10.55A4.003 4.003 0 0 0 10 13c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6Z" />
  </svg>
);

export const TerminalIcon: FunctionComponent<IconSVGProps> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 7.5l3 2.25-3 2.25m4.5 0h3m-9 8.25h13.5A2.25 2.25 0 0 0 21 18V6a2.25 2.25 0 0 0-2.25-2.25H5.25A2.25 2.25 0 0 0 3 6v12a2.25 2.25 0 0 0 2.25 2.25Z" />
  </svg>
);

export const AppTitleIcon: FunctionComponent<IconSVGProps> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-10 h-10 text-purple-400" {...props}>
    <path d="M12 1.75A10.25 10.25 0 1 0 22.25 12 10.263 10.263 0 0 0 12 1.75ZM8.644 5.232a.75.75 0 0 1 .788.082l6 4.5a.75.75 0 0 1 0 1.372l-6 4.5a.75.75 0 0 1-1.171-.686V9.955c0-.331.126-.645.346-.88l1.712-1.843h-1.63a.75.75 0 0 1-.75-.75v-.5a.75.75 0 0 1 .75-.75h2.572Zm7.036 6.313a.75.75 0 0 1-.327 1.008l-3.5 2a.75.75 0 0 1-1.04-.6V9.045a.75.75 0 0 1 1.04-.6l3.5 2a.75.75 0 0 1 .327 1.008Z" />
  </svg>
);

export const LockIcon: FunctionComponent<IconSVGProps> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path fillRule="evenodd" d="M12 1.5a5.25 5.25 0 0 0-5.25 5.25v3a3 3 0 0 0-3 3v6.75a3 3 0 0 0 3 3h10.5a3 3 0 0 0 3-3v-6.75a3 3 0 0 0-3-3v-3c0-2.9-2.35-5.25-5.25-5.25Zm3.75 8.25v-3a3.75 3.75 0 1 0-7.5 0v3h7.5Z" clipRule="evenodd" />
  </svg>
);


export const CurrentTrackIcon: FunctionComponent<IconSVGProps> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" {...props}>
    <path d="M7 4a3 3 0 0 1 6 0v6a3 3 0 1 1-6 0V4Z" />
    <path d="M5.5 16.5a1.5 1.5 0 0 1-3 0V15a6.5 6.5 0 0 1 13 0v1.5a1.5 1.5 0 0 1-3 0V15a3.5 3.5 0 0 0-7 0v1.5Z" />
  </svg>
);


export const BeatFileIcon: FunctionComponent<IconSVGProps> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" {...props}>
    <path d="M15.905 2.844a.75.75 0 0 1 .227 1.03l-2.013 3.487a.75.75 0 0 1-1.259-.091L10.5 3.58V12a2.5 2.5 0 0 1-5 0V9.062a4.513 4.513 0 0 0 1.5.209V12a1 1 0 1 0 2 0V4.695L7.095 2.844a.75.75 0 0 1 .227-1.03A.75.75 0 0 1 8.352 2l2.013 3.487L12.905 2a.75.75 0 0 1 1.03.227.75.75 0 0 1-.227 1.03l-2.013 3.487a.75.75 0 0 1-1.259-.091L8.075 3.164l2.412 4.177a2.5 2.5 0 0 1-4.33 2.5H3.75a.75.75 0 0 1 0-1.5h2.407A1 1 0 0 0 7.5 7.28V4.695L4.595 2.844a.75.75 0 0 1 .227-1.03.75.75 0 0 1 1.03.227L8.352 6l2.013-3.487L12.905 6l2.013-3.487a.75.75 0 0 1 1.03-.227.75.75 0 0 1-.045.457Z" />
  </svg>
);