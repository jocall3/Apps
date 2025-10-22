
import type { BestiaryEntry } from '../../../types';

export const bestiary: BestiaryEntry[] = [
    {
        id: 'bestiary_001',
        title: 'Prompt Golems',
        appearance: 'Shapeless, hulking constructs of pure text. They are not born; they are made, assembled word by word from the raw material of a user\'s query.',
        behavior: 'A Prompt Golem is a creature of absolute servitude. Its entire existence is defined by the instructions it is given at its creation. However, a poorly constructed Golem (one with ambiguous language or contradictory instructions) can become a dangerous and unpredictable beast.',
        habitat: 'They form in the input fields and are consumed by the Great Models (GPT and Gemini) in the act of generation. Their lifespan is fleeting, but their impact is everything.',
        jesterNote: 'Treat your prompts with respect. You are not just typing words; you are breathing life into a creature of pure logic. Don\'t be a slob. A lazy prompt creates a monster, and then I have to clean up the mess.',
        content: ''
    },
    {
        id: 'bestiary_002',
        title: 'Syntactic Gremlins',
        appearance: 'Tiny, mischievous, and almost invisible. They are rarely seen directly, but their presence is felt as a sudden, inexplicable bug or a `ReferenceError` that makes no goddamn sense.',
        behavior: 'These little bastards feed on entropy. A forgotten semicolon, a mismatched bracket, a typo in a variable name—these are the feasts they crave. They don\'t crash the system out of malice, but out of a playful love for chaos.',
        habitat: 'They live in the very code of the MetaLab itself, nesting in the dark, dusty corners of old Javascript libraries and complex configuration files.',
        jesterNote: 'The only known predators of the Syntactic Gremlin are a good linter, a thorough code review, and a healthy dose of paranoia. If you think you\'ve fixed a bug caused by one, you probably just scared it into hiding somewhere else. Stay vigilant.',
        content: ''
    },
     {
        id: 'bestiary_003',
        title: 'API Banshee',
        appearance: 'A translucent, wailing entity that flickers in the server logs just before dawn. It is composed of pure, deprecated code.',
        behavior: 'The API Banshee is a herald of doom for software developers. It appears in the weeks leading up to the deprecation of a critical API endpoint. Its mournful wail manifests as a series of `WARNING` messages in the console, which are almost always ignored. When the API is finally shut down, the Banshee\'s wail becomes a series of fatal `404 Not Found` errors.',
        habitat: 'It haunts legacy codebases and the "deprecated" sections of technical documentation.',
        jesterNote: 'The cry of the Banshee is a warning. Heed it. For if you ignore her, she will return to drag your application, screaming, into the land of the dead. (Also known as "technical debt hell.")',
        content: ''
    },
    {
        id: 'bestiary_004',
        title: 'Cache Hydra',
        appearance: 'A multi-headed beast of a bug that lives in the tangled warrens of your application\'s caching layers (CDN, browser, server-side, etc.). Each head is a single, stale piece of data.',
        behavior: 'The Cache Hydra is a formidable foe. When a developer attempts to slay one of its heads by clearing a single cache (e.g., the browser cache), the beast roars, and two new, even more obscure caches are revealed to be the true source of the problem (e.g., a misconfigured service worker and an intermediary proxy server).',
        habitat: 'Everywhere and nowhere. It lives in the spaces *between* your services.',
        jesterNote: 'You cannot defeat the Hydra by cutting off its heads. The only way to slay the beast is to find its heart: a single, missing `Cache-Control: no-cache` header, hidden deep in the oldest part of your code. Good luck with that.',
        content: ''
    },
    {
        id: 'bestiary_005',
        title: 'Latency Sloth',
        appearance: 'A slow, sleepy, and almost invisible creature that hangs upside down from the fiber optic cables of a slow network connection.',
        behavior: 'The Latency Sloth is a passive but infuriating beast. It doesn\'t crash your application; it just makes it... unbearable. It moves at a glacial pace, taking tiny, deliberate bites out of your data packets, causing high ping times and infuriatingly long loading spinners. It is the physical embodiment of the phrase "I\'ll get to it eventually."',
        habitat: 'Bad coffee shop Wi-Fi, over-congested cell towers, and any transatlantic cable that happens to be near a curious shark.',
        jesterNote: 'There is no way to fight a Latency Sloth. You can only wait. Or, you know, find a better internet connection. It is the universe\'s way of teaching you the virtue of patience. Or the virtue of paying for a better data plan.',
        content: ''
    },
];
