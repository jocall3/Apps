
import type { LoreDocument, CaseFile, PersonnelFile, BestiaryEntry, ChildLogEntry } from '../../types';
import { caseFiles } from './data/case_files';
import { treatises } from './data/philosophical_treatises';
import { mythos } from './data/creation_mythos';
import { bestiary } from './data/bestiary';
import { biographies } from './data/biographies';
import { childLogsData } from './data/child_logs';
import { future } from './data/future';
import { jestersCorner } from './data/jesters_corner';
import { legends } from './data/legends';
import { legalFictions } from './data/legal_fictions';
import { memos } from './data/memos';
import { personnel } from './data/olympus_personnel';
import { projectGenesis } from './data/project_genesis';

export const allLore: (LoreDocument | CaseFile | PersonnelFile | BestiaryEntry)[] = [
    ...caseFiles,
    ...treatises,
    ...mythos,
    ...bestiary,
    ...biographies,
    ...childLogsData,
    ...future,
    ...jestersCorner,
    ...legends,
    ...legalFictions,
    ...memos,
    ...personnel,
    ...projectGenesis,
].sort((a, b) => a.id.localeCompare(b.id));

interface LoreCategory {
    id: string;
    title: string;
    documents: LoreDocument[];
}

export const loreCategories: LoreCategory[] = [
    { id: 'genesis', title: 'Project Genesis', documents: projectGenesis },
    { id: 'case', title: 'Case Files', documents: caseFiles },
    { id: 'personnel', title: 'Olympus Personnel', documents: personnel },
    { id: 'child', title: 'Child Protocol', documents: childLogsData },
    { id: 'treatises', title: 'Philosophical Treatises', documents: treatises },
    { id: 'mythos', title: 'Creation Mythos', documents: mythos },
    { id: 'bestiary', title: 'Bestiary', documents: bestiary },
    { id: 'biographies', title: 'Biographies & Logs', documents: biographies },
    { id: 'future', title: 'Future of the MetaLab', documents: future },
    { id: 'memos', title: 'Internal Memos', documents: memos },
    { id: 'legends', title: 'Legends of the Noosphere', documents: legends },
    { id: 'jesters', title: 'Jester\'s Corner', documents: jestersCorner },
    { id: 'legal', title: 'Legal Fictions', documents: legalFictions },
];
