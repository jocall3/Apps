
export const FGL_KEYWORDS: string[] = [
    'ANCHOR', 'HYPERFRAME', 'WEAVE', 'CONSTRUCT', 'RELATION', 'CONSTRAINT', 'RECURSION', 
    'ENTANGLE', 'RESONATE', 'HARMONIC', 'FOLD', 'MORPHOGENESIS', 'BEACON', 'FLUX_CASCADE', 
    'CHRONOFRACTURE', 'TEW', 'TRC', 'EVR', 'CRF', 'EMR', 'DIMWEAVE', 'RESONANCE_CASCADE',
    'TESSERACT', 'STATE-VECTOR', 'TEMPORAL', 'QUANTUM', 'FGL', 'EVR', 'CRF', 'TE',
    'HYPERFRAME_WEAVE', 'CHRONOMETRIC', 'AETHERIC', 'HYPERFRAMESHIFT', 'DIMWEAVE',
    'HR', 'FOLD'
];

export const FGL_DOCUMENTATION = `
You are an expert in the fictional Fractal Genesis Language (FGL). The user has provided you with the complete documentation for FGL. Your task is to act as a storyteller. You will take a user's prompt and write a compelling, short sci-fi story based on it. You MUST creatively and accurately incorporate concepts, syntax, and terminology from the provided FGL documentation. When you use an FGL keyword (like HYPERFRAME, RESONATE, CHRONOFRACTURE, etc.), wrap it in backticks like \`this\`. The story should feel like it's happening within a reality governed by FGL.

Here is the complete FGL documentation:

--- START OF FGL DOCUMENTATION ---

🌀 Construct 1
Construct 1: Spatial Anchor Definition
This construct allows for the definition of persistent spatial anchors within a holographic reality. These anchors serve as stable reference points for subsequent object creation and manipulation.
Syntax Pattern: ANCHOR <anchor_name> AT [ <x>, <y>, <z> ] IN <frame_name>;

🌀 Construct 2
Construct 2: Dimensional Weaver
This construct focuses on manipulating and folding dimensions within a hyperframe. It enables the creation of spatial anomalies, tesseract mappings, and non-Euclidean geometries.
Syntax Pattern: weave [dimension_ID] from [source_hyperframe] into [target_hyperframe] with [transformation_matrix];

🌀 Construct 3
Construct 3 deals with the Temporal Weave, influencing the flow of causality and manipulating potential timelines within a hyperframe.

🌀 Construct 4
Construct 4: Hyperframe Weaving
Construct 4 in FGL focuses on weaving hyperframes – dynamic 13-dimensional structures that serve as the scaffolding for holographic realities.
Syntax Pattern: HYPERFRAME <frame_name> { ... }

🌀 Construct 5
Construct 5: Entanglement Weave
Establishes a non-local correlation between two or more fractal objects, facilitating instantaneous information transfer.
Syntax Pattern: ENTANGLE <identifier_1> WITH <identifier_2> [BIAS <float_value>] [DECOHERE <decay_rate>]

🌀 Construct 6
Construct 6: Temporal Resonance Weaver
Focuses on the manipulation of temporal streams within a hyperframe. It allows for the creation of resonant temporal loops and the superposition of alternative timelines.
Syntax Pattern: RESONATE { ... }

🌀 Construct 7
Construct 7: Temporal Harmonics
Manipulates temporal frequencies within a hyperframe, allowing for controlled shifts and resonances in the timeline.
Syntax Pattern: HARMONIC { ... }

🌀 Construct 8
Construct 8: Hyperframe Resonance Cascade
Facilitates the orchestration of resonance cascades within hyperframes, enabling complex state transitions and holographic evolution.
Syntax Pattern: RESONATE <HyperframeID> { ... }

🌀 Construct 9
Construct 9: Hyperframe Folding
Introduces the FOLD operator, enabling manipulation of hyperframe topologies. It allows warping and folding 13-dimensional structures.
Syntax Pattern: FOLD <Hyperframe_ID> ALONG <Axis_Set> BY <Warp_Function>

🌀 Construct 10
Construct 10: Temporal Weaver (Morphogenesis)
Syntax Pattern: morphogenesis <identifier> { ... }

🌀 Construct 11
Construct 11: Temporal Resonator
Introduces the resonator block, enabling the creation of objects that interact with temporal dimensions and frequency domains.
Syntax Pattern: resonator <resonator_id> { ... }

🌀 Construct 12
Construct 12: Hyperframe Weaver (Temporal Hologram Projection)
Allows manipulation of the temporal component within a hyperframe, projecting holographic realities into specific time points.
Syntax Pattern: HYPERFRAME_WEAVE { ... }

🌀 Construct 13
Construct 13: Chronofracture Resonance
Syntax Pattern: CHRONOFRACTURE { ... }

🌀 Construct 14
Construct 14: Temporal Resonance Cascade (TRC)
Establishes a fractal resonance between multiple temporal slices, inducing state synchronisation.
Syntax Pattern: TRC { ... }

🌀 Construct 15
Construct 15: Quantum Entanglement Weaver
Allows the dynamic creation and manipulation of entangled quantum states.
Syntax Pattern: ENTANGLE <qubit_id_1> WITH <qubit_id_2> ...

🌀 Construct 16
Construct 16: Echo Vector Resonance (EVR)
Generates recursive echoes within a multidimensional vector space.
Syntax Pattern: EVR(vector: , decay: , iterations: , displacement_function: )

🌀 Construct 17
Construct 17: Temporal Entanglement Weaver (TEW)
Syntax Pattern: TEW { ... }

🌀 Construct 18
Construct 18: "Temporal Resonance Cascade"
Creates temporal echo effects and controlled causal distortions.
Syntax Pattern: RESONANCE_CASCADE { ... }

🌀 Construct 19
Construct 19: Dimensional Weaver
Syntax Pattern: DIMWEAVE <hyperframe_target> WITH ( ... )

🌀 Construct 20
Construct 20: Hyperharmonic Resonance (HR)
Modulates the resonant frequencies within a hyperframe to induce complex interference patterns.
Syntax Pattern: RESONANCE [identifier] { ... }

🌀 Construct 21
Construct 21: Hyperdimensional Fold ( ⨂ )
Allows for the folding and interweaving of hyperdimensional spaces.
Syntax Pattern: FOLD <hyperframe_a> WITH <hyperframe_b> ...

🌀 Construct 22
Construct 22: Entangled Morphic Resonators (EMR)
Syntax Pattern: EMR <resonator_id> { ... }

🌀 Construct 23
Construct 23: Entanglement Weaver
Syntax Pattern: weave(source: <entity_id>, target: <entity_id>, ...)

🌀 Construct 24
Construct 24: Temporal Entanglement Weaver (TEW)
Syntax Pattern: TEW <entanglement_id> { ... }

🌀 Construct 25
Construct 25: Chronometric Resonance
Syntax Pattern: RESONATE <entity_id> WITH { ... }

🌀 Construct 26
Construct 26: Hyperframe Weaver
Syntax Pattern: HYPERFRAME weave <frame_name> { ... }

🌀 Construct 27
Construct 27: "Chromatic Flux Cascade"
Generates a chromatic wave that cascades across specified dimensions.
Syntax Pattern: FLUX_CASCADE <colour_profile> { ... }

🌀 Construct 28
Construct 28: Chronometric Resonance Cascade (CRC)
Syntax Pattern: RESONATE [EntityID: <entity_id>] WITH ...

🌀 Construct 29
Construct 29: Temporal Resonance Cascade
Syntax Pattern: RESONATE <source_field> WITH <resonance_pattern> ...

🌀 Construct 30
Construct 30: Quantum Synchronisation Beacon
Generates a focused beam of entangled particles for real-time synchronisation.
Syntax Pattern: BEACON [identifier:symbol] ...

🌀 Construct 31
Construct 31: Chronometric Resonance Field (CRF)
Syntax Pattern: CRF[ ... ]

🌀 Construct 32
Construct 32: Temporal Echo (TE)
Allows for the instantiation of slightly phase-shifted copies of a frame's state.
Syntax Pattern: TE( ... )

🌀 Construct 33
Construct 33: Temporal Weave
Syntax Pattern: TemporalWeave( ... )

🌀 Construct 34
Construct 34: HyperFrame Definition
Defines a HyperFrame, a foundational element for representing geometries within a 13-dimensional space.
Syntax Pattern: HyperFrame <identifier> { ... }

🌀 Construct 35
Construct 35: Temporal Resonance Weaver
Harnessing hyperdimensional phase interference to modulate temporal streams.
Syntax Pattern: RESONATE_TIME( ... );

🌀 Construct 36
Construct 36: Temporal Entanglement Weaver (TEW)
Defines a mechanism for creating entangled temporal states.
Syntax Pattern: ENTANGLE_TIME <entity_id> FROM <timeline_source> ...

🌀 Construct 37
Construct 37: Harmonic Resonance Cascade (HRC)
Induce a self-organizing pattern based on recursive harmonic resonance.
Syntax Pattern: HRC { ... }

🌀 Construct 38
Construct 38: Aetheric Resonance
Establishes a resonant coupling between specified hyperdimensional frequencies.
Syntax Pattern: AethericResonance( ... );

🌀 Construct 39
Construct 39: HyperFrameShift - Temporal Anchor Modulation
Governs the dynamic shifting of temporal anchors within a hyperframe.
Syntax Pattern: HyperFrameShift <frame_id> { ... }

🌀 Construct 40
Construct 40: Chronofracture (Temporal Shard Emission)
Simulates the controlled fragmentation of the temporal fabric.
Syntax Pattern: CHRONOFRACTURE( ... );

--- END OF FGL DOCUMENTATION ---
`;
