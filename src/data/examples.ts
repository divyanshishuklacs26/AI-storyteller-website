import type {
  StoryConfig,
  TablePreview,
  GeneratedStory,
  StoryVisual,
  StoryInsights,
  ImageBackdropKey,
} from '../types/story';

export interface ExamplePreset {
  id: string;
  category: string;
  title: string;
  description: string;
  imageKey: ImageBackdropKey;
  recommendedMode: StoryConfig['mode'];
  recommendedTone: StoryConfig['tone'];
  inputText: string;
  previewTable?: TablePreview;
  sampleOutput: {
    story: Omit<GeneratedStory, 'id' | 'createdAt' | 'sourcePreview' | 'config'>;
    visual: StoryVisual;
    insights: StoryInsights;
  };
}

export const EXAMPLE_PRESETS: ExamplePreset[] = [
  {
    id: 'science-photosynthesis',
    category: 'Science Topic',
    title: 'How Sunlight Becomes Leaf Energy',
    description: 'Chlorophyll light capture, water splitting, carbon fixation, and oxygen release.',
    imageKey: 'science_lab',
    recommendedMode: 'educational',
    recommendedTone: 'educational',
    inputText: `Photosynthesis takes place primarily inside plant leaf chloroplasts containing chlorophyll a and b. During light-dependent reactions on the thylakoid membranes, solar photons energize electrons and split water (H2O) molecules, releasing oxygen (O2) as a byproduct while generating ATP and NADPH. In the Calvin cycle inside the stroma, the enzyme RuBisCO captures atmospheric carbon dioxide (CO2) and uses ATP and NADPH to synthesize three-carbon sugars that form glucose (C6H12O6). Roughly 6 molecules of CO2 and 6 molecules of H2O combine using light energy to produce 1 molecule of glucose and 6 molecules of O2.`,
    sampleOutput: {
      story: {
        title: 'The Quiet Solar Kitchen Inside Every Green Leaf',
        subtitle: 'How a single sunlit cell turns air, water, and photons into living fuel',
        introduction:
          'Long before human engineers built solar panels, green leaves mastered a two-stage chemical engine inside microscopic chloroplasts.',
        sections: [
          {
            id: 'sec-1',
            heading: 'Morning Light Meets the Thylakoid',
            content:
              'When morning sunlight strikes a leaf, photons travel straight into chloroplasts packed with chlorophyll a and b. Across the folded thylakoid membranes, that light energy acts like a spark—exciting electrons and splitting incoming water (H2O) molecules apart. Oxygen (O2) drifts freely out into the air as a vital byproduct, while the leaf bottles the captured energy into two high-powered carrier molecules: ATP and NADPH.',
            isFactualAnchor: true,
            highlightedConcepts: ['chlorophyll a and b', 'thylakoid membranes', 'water (H2O)', 'ATP and NADPH'],
          },
          {
            id: 'sec-2',
            heading: 'The Calvin Cycle Assembly Line',
            content:
              'Inside the surrounding fluid of the stroma, the second shift begins without needing direct sunlight. The enzyme RuBisCO plucks carbon dioxide (CO2) molecules from the atmosphere and feeds them into the Calvin cycle. Powered by the freshly minted ATP and NADPH, the cycle stitches carbon atoms together into three-carbon sugars that ultimately form glucose (C6H12O6).',
            isFactualAnchor: true,
            highlightedConcepts: ['Calvin cycle', 'RuBisCO', 'carbon dioxide (CO2)', 'glucose (C6H12O6)'],
          },
          {
            id: 'sec-3',
            heading: 'The Balanced Recipe of Life',
            content:
              'Every step obeys strict atomic accounting: roughly 6 molecules of CO2 and 6 molecules of H2O combine under light energy to yield 1 molecule of glucose and 6 molecules of O2. What feels like stillness in a sunlit forest is actually billions of silent solar kitchens feeding the biosphere.',
            isFactualAnchor: true,
            highlightedConcepts: ['6 molecules of CO2', '1 molecule of glucose', '6 molecules of O2'],
          },
        ],
        keyTakeaways: [
          'Photosynthesis splits into two coordinated stages: light-dependent reactions (thylakoid) and the Calvin cycle (stroma).',
          'Water splitting supplies electrons and releases O2, while ATP and NADPH power sugar assembly.',
          'The balanced chemical ratio transforms 6 CO2 + 6 H2O into 1 glucose + 6 O2.',
        ],
        moralOrLesson:
          'Complex natural abundance relies on patient two-step energy conversion: capturing fleeting energy first, then storing it in stable form.',
        inputSummary:
          'Overview of photosynthesis detailing chlorophyll pigments, light-dependent water splitting into O2/ATP/NADPH, RuBisCO-driven Calvin cycle sugar synthesis, and the 6 CO2 + 6 H2O stoichiometry.',
        extractedFacts: [
          { fact: 'Site of light-dependent reactions', sourceValue: 'Thylakoid membranes' },
          { fact: 'Carbon-fixing enzyme in the stroma', sourceValue: 'RuBisCO' },
          { fact: 'Stoichiometric inputs per glucose molecule', sourceValue: '6 CO2 + 6 H2O' },
          { fact: 'Oxygen released per glucose synthesized', sourceValue: '6 O2 molecules' },
        ],
        factualVsCreativeNote:
          'The "solar kitchen" metaphor is creative framing; every organelle, molecule, enzyme, and stoichiometric ratio comes strictly from your input.',
        topicDomain: 'science',
      },
      visual: {
        visualTitle: 'Photosynthesis Energy Conversion Cycle',
        visualSubtitle: 'From solar photons and water to glucose and breathable oxygen',
        recommendedLayout: 'conceptmap',
        sceneTheme: 'science',
        nodes: [
          {
            id: 'sunlight',
            label: 'Solar Photons',
            shortTag: 'Input Energy',
            explanation: 'Light particles strike chlorophyll a and b inside leaf chloroplasts to excite electrons.',
            category: 'factor',
            importance: 3,
            iconHint: 'sun',
            stepOrder: 1,
          },
          {
            id: 'water',
            label: 'Water Splitting (H2O)',
            shortTag: '6 Molecules',
            explanation: 'Thylakoid reactions split 6 H2O molecules, supplying electrons and releasing oxygen.',
            category: 'factor',
            importance: 2,
            iconHint: 'water',
            metricBadge: '6 H2O',
            stepOrder: 2,
          },
          {
            id: 'carriers',
            label: 'ATP & NADPH Carriers',
            shortTag: 'Energy Bridge',
            explanation: 'Short-term chemical batteries charged during light-dependent reactions.',
            category: 'core',
            importance: 3,
            iconHint: 'zap',
            stepOrder: 3,
          },
          {
            id: 'oxygen',
            label: 'Oxygen Release (O2)',
            shortTag: 'Byproduct',
            explanation: '6 molecules of O2 exit the leaf into the atmosphere.',
            category: 'outcome',
            importance: 2,
            iconHint: 'leaf',
            metricBadge: '6 O2',
            stepOrder: 4,
          },
          {
            id: 'co2',
            label: 'Carbon Dioxide (CO2)',
            shortTag: '6 Molecules',
            explanation: 'Captured from the air by the RuBisCO enzyme inside the chloroplast stroma.',
            category: 'factor',
            importance: 2,
            iconHint: 'globe',
            metricBadge: '6 CO2',
            stepOrder: 5,
          },
          {
            id: 'glucose',
            label: 'Glucose Sugar (C6H12O6)',
            shortTag: 'Final Fuel',
            explanation: 'The Calvin cycle builds 3-carbon sugars into 1 stable glucose molecule.',
            category: 'outcome',
            importance: 3,
            iconHint: 'sparkles',
            metricBadge: '1 Glucose',
            stepOrder: 6,
          },
        ],
        connections: [
          { fromId: 'sunlight', toId: 'carriers', label: 'excites electrons', strength: 'primary' },
          { fromId: 'water', toId: 'carriers', label: 'donates electrons', strength: 'primary' },
          { fromId: 'water', toId: 'oxygen', label: 'releases', strength: 'primary' },
          { fromId: 'carriers', toId: 'glucose', label: 'powers Calvin cycle', strength: 'primary' },
          { fromId: 'co2', toId: 'glucose', label: 'fixed by RuBisCO', strength: 'primary' },
        ],
        annotations: [
          {
            title: 'Light Stage (Thylakoid)',
            detail: 'Photons + H2O generate ATP/NADPH and vent 6 O2 molecules.',
            nodeId: 'carriers',
          },
          {
            title: 'Dark Stage (Stroma)',
            detail: 'RuBisCO binds 6 CO2 using ATP/NADPH to assemble 1 glucose.',
            nodeId: 'glucose',
          },
        ],
        keywords: ['Chlorophyll', 'Thylakoid', 'Stroma', 'RuBisCO', 'ATP', 'NADPH', 'Calvin Cycle', 'Glucose'],
        illustrationScene: {
          sceneTitle: 'Chloroplast Solar Exchange',
          motifType: 'cycle',
          elements: [
            { label: 'Sunlight', role: 'Photon Driver', shape: 'circle', accent: 'amber' },
            { label: 'Water (6 H2O)', role: 'Electron Donor', shape: 'wave', accent: 'blue' },
            { label: 'Chloroplast', role: 'Reaction Hub', shape: 'hexagon', accent: 'emerald' },
            { label: 'CO2 Capture', role: 'Carbon Input', shape: 'pill', accent: 'violet' },
            { label: 'Glucose & O2', role: 'Living Output', shape: 'diamond', accent: 'coral' },
          ],
        },
        chartData: {
          hasNumericData: true,
          chartType: 'bar',
          title: 'Balanced Molecular Count per Glucose Molecule',
          xAxisLabel: 'Molecule',
          yAxisLabel: 'Molecule Count',
          series: [
            { name: 'CO2 Input', value: 6, unit: 'molecules' },
            { name: 'H2O Input', value: 6, unit: 'molecules' },
            { name: 'O2 Output', value: 6, unit: 'molecules' },
            { name: 'Glucose Output', value: 1, unit: 'molecule' },
          ],
        },
      },
      insights: {
        executiveSummary:
          'The source describes a balanced biochemical conservation loop inside leaf chloroplasts linking light capture directly to carbon fixation.',
        patterns: [
          'Two spatial compartments divide labor: thylakoid membranes handle light energy, while the stroma performs sugar synthesis.',
          'Every output of the light reaction (ATP, NADPH) becomes the exact fuel input of the Calvin cycle.',
        ],
        relationships: [
          { entityA: 'Chlorophyll a & b', entityB: 'H2O', relationship: 'Energized electrons split water molecules' },
          { entityA: 'RuBisCO', entityB: 'CO2', relationship: 'Captures atmospheric carbon into the Calvin cycle' },
          { entityA: 'ATP & NADPH', entityB: 'Glucose', relationship: 'Supply energy for three-carbon sugar synthesis' },
        ],
        trends: ['Equal 6:6:6 molecular stoichiometry among CO2 consumed, H2O split, and O2 released.'],
        keyObservations: [
          'Oxygen is generated strictly from splitting water during the light-dependent stage.',
          'Chlorophyll a and b work together to harvest solar photons.',
        ],
        unexpectedFindings: [
          'Although CO2 is the carbon backbone of glucose, O2 gas released to the atmosphere originates from H2O splitting.',
        ],
        mainThemes: [
          { theme: 'Light Energy Capture', weight: 40, description: 'Photons, chlorophyll, and water splitting.' },
          { theme: 'Carbon Fixation', weight: 40, description: 'RuBisCO and the Calvin cycle.' },
          { theme: 'Stoichiometric Balance', weight: 20, description: '6 CO2 + 6 H2O yielding glucose and 6 O2.' },
        ],
        charts: [
          {
            id: 'photo-stoich',
            title: 'Molecular Stoichiometry per Glucose Synthesis',
            description: 'Exact molecule counts stated in the source equation.',
            chartType: 'bar',
            xKey: 'Molecule',
            yKey: 'Count',
            unit: 'molecules',
            data: [
              { label: 'CO2 In', value: 6 },
              { label: 'H2O In', value: 6 },
              { label: 'O2 Out', value: 6 },
              { label: 'Glucose Out', value: 1 },
            ],
          },
        ],
        hasQuantitativeCharts: true,
        dataGroundedDisclaimer:
          'All molecular counts (6 CO2, 6 H2O, 1 Glucose, 6 O2) are taken directly from your source text.',
      },
    },
  },
  {
    id: 'business-saas-metrics',
    category: 'Business Dataset',
    title: 'Quarterly Revenue & Retention Ledger',
    description: 'Four-quarter SaaS revenue, customer count, churn rate, and expansion data.',
    imageKey: 'business_prism',
    recommendedMode: 'business',
    recommendedTone: 'professional',
    inputText: `Quarterly performance briefing for CloudCraft Operations across Q1–Q4. Notice how churn dropped after onboarding redesign in Q2 while net expansion accelerated in Q4.`,
    previewTable: {
      sheetName: 'Q1_Q4_Metrics',
      headers: ['Quarter', 'ARR ($K)', 'Active Customers', 'Monthly Churn (%)', 'Net Expansion ($K)'],
      rows: [
        ['Q1', 420, 140, 4.2, 28],
        ['Q2', 515, 168, 3.1, 44],
        ['Q3', 640, 195, 2.4, 68],
        ['Q4', 810, 232, 1.8, 105],
      ],
      totalRows: 4,
    },
    sampleOutput: {
      story: {
        title: 'The Quarter Everything Clicked: CloudCraft’s Retention Turnaround',
        subtitle: 'How cutting churn from 4.2% to 1.8% unlocked $810K in annual recurring revenue',
        introduction:
          'At the start of Q1, CloudCraft Operations was filling a leaky bucket: 140 customers generated $420K in ARR, yet a 4.2% monthly churn rate threatened long-term momentum.',
        sections: [
          {
            id: 'b-1',
            heading: 'Q1–Q2: Plugging the Onboarding Leak',
            content:
              'When CloudCraft redesigned its onboarding experience in Q2, the impact appeared immediately in the ledger. Active customers climbed from 140 to 168, ARR rose to $515K, and monthly churn fell a full percentage point from 4.2% to 3.1%.',
            isFactualAnchor: true,
            highlightedConcepts: ['$420K ARR', '4.2% churn', 'Q2 onboarding redesign', '3.1% churn'],
          },
          {
            id: 'b-2',
            heading: 'Q3–Q4: Compounding Expansion',
            content:
              'By Q3, retention stabilized even further at 2.4% churn across 195 accounts, pushing ARR to $640K. With existing customers staying longer, Net Expansion nearly quadrupled across the year—from $28K in Q1 to $68K in Q3 and $105K in Q4—propelling total ARR to $810K across 232 active customers.',
            isFactualAnchor: true,
            highlightedConcepts: ['2.4% churn', '$640K ARR', '$105K Net Expansion', '$810K ARR'],
          },
        ],
        keyTakeaways: [
          'ARR grew 92.9% from Q1 ($420K) to Q4 ($810K) while customer count grew from 140 to 232.',
          'Monthly churn more than halved from 4.2% in Q1 to 1.8% in Q4 following Q2 onboarding changes.',
          'Net Expansion accelerated every quarter: $28K → $44K → $68K → $105K.',
        ],
        moralOrLesson:
          'Retention is the quiet multiplier behind expansion: fix customer onboarding first, and upsell momentum follows naturally.',
        inputSummary:
          'Four-quarter SaaS operational dataset for CloudCraft Operations tracking ARR ($420K–$810K), Active Customers (140–232), Monthly Churn (4.2%–1.8%), and Net Expansion ($28K–$105K).',
        extractedFacts: [
          { fact: 'Q1 to Q4 ARR growth', sourceValue: '$420K → $810K' },
          { fact: 'Monthly Churn reduction', sourceValue: '4.2% → 1.8%' },
          { fact: 'Active Customers growth', sourceValue: '140 → 232' },
          { fact: 'Q4 Net Expansion', sourceValue: '$105K' },
        ],
        factualVsCreativeNote:
          'Every financial figure and quarter metric is verbatim from the CloudCraft Q1–Q4 dataset; narrative pacing frames the causal sequence.',
        topicDomain: 'business',
      },
      visual: {
        visualTitle: 'CloudCraft Retention-to-Expansion Flywheel',
        visualSubtitle: 'Q1–Q4 trajectory across churn, customer base, and ARR',
        recommendedLayout: 'infographic',
        sceneTheme: 'business',
        nodes: [
          {
            id: 'q1-base',
            label: 'Q1 Baseline',
            shortTag: '$420K ARR',
            explanation: 'Started the year with 140 active customers and elevated 4.2% monthly churn.',
            category: 'event',
            importance: 2,
            iconHint: 'chart',
            metricBadge: '4.2% Churn',
            stepOrder: 1,
          },
          {
            id: 'q2-onboard',
            label: 'Q2 Onboarding Redesign',
            shortTag: 'Turning Point',
            explanation: 'Product onboarding improvements cut churn to 3.1% and raised ARR to $515K.',
            category: 'core',
            importance: 3,
            iconHint: 'lightbulb',
            metricBadge: '$515K ARR',
            stepOrder: 2,
          },
          {
            id: 'q3-scale',
            label: 'Q3 Retention Stability',
            shortTag: '195 Accounts',
            explanation: 'Churn dropped to 2.4% while Net Expansion surged to $68K.',
            category: 'factor',
            importance: 2,
            iconHint: 'shield',
            metricBadge: '$640K ARR',
            stepOrder: 3,
          },
          {
            id: 'q4-peak',
            label: 'Q4 Expansion Surge',
            shortTag: '$810K ARR',
            explanation: 'Reached 232 accounts, 1.8% churn, and $105K Net Expansion.',
            category: 'outcome',
            importance: 3,
            iconHint: 'target',
            metricBadge: '$105K Exp',
            stepOrder: 4,
          },
        ],
        connections: [
          { fromId: 'q1-base', toId: 'q2-onboard', label: 'triggers redesign', strength: 'primary' },
          { fromId: 'q2-onboard', toId: 'q3-scale', label: 'cuts churn', strength: 'primary' },
          { fromId: 'q3-scale', toId: 'q4-peak', label: 'compounds expansion', strength: 'primary' },
        ],
        annotations: [
          { title: 'Churn Halved', detail: '4.2% in Q1 declined steadily to 1.8% by Q4.', nodeId: 'q3-scale' },
          { title: '3.75x Expansion', detail: 'Net Expansion rose from $28K (Q1) to $105K (Q4).', nodeId: 'q4-peak' },
        ],
        keywords: ['ARR', 'Churn Rate', 'Onboarding', 'Net Expansion', 'Retention', 'Q1–Q4'],
        illustrationScene: {
          sceneTitle: 'Growth Trajectory',
          motifType: 'growth',
          elements: [
            { label: 'Q1 ($420K)', role: 'Baseline', shape: 'circle', accent: 'blue' },
            { label: 'Q2 Redesign', role: 'Catalyst', shape: 'diamond', accent: 'amber' },
            { label: 'Q3 ($640K)', role: 'Momentum', shape: 'hexagon', accent: 'violet' },
            { label: 'Q4 ($810K)', role: 'Peak Scale', shape: 'pill', accent: 'emerald' },
          ],
        },
        chartData: {
          hasNumericData: true,
          chartType: 'area',
          title: 'ARR ($K) vs Net Expansion ($K) by Quarter',
          xAxisLabel: 'Quarter',
          yAxisLabel: 'USD ($K)',
          series: [
            { name: 'Q1', value: 420, secondaryValue: 28, unit: '$K' },
            { name: 'Q2', value: 515, secondaryValue: 44, unit: '$K' },
            { name: 'Q3', value: 640, secondaryValue: 68, unit: '$K' },
            { name: 'Q4', value: 810, secondaryValue: 105, unit: '$K' },
          ],
        },
      },
      insights: {
        executiveSummary:
          'CloudCraft Operations demonstrated compounding revenue acceleration driven simultaneously by new account acquisition (+65.7%) and sharp churn compression (-2.4 percentage points).',
        patterns: [
          'Every quarter recorded higher absolute ARR growth than the prior quarter (+$95K, +$125K, +$170K).',
          'Churn declined monotonically every quarter after Q1.',
        ],
        relationships: [
          { entityA: 'Q2 Onboarding Redesign', entityB: 'Monthly Churn', relationship: 'Coincided with a drop from 4.2% to 3.1% and onward to 1.8%' },
          { entityA: 'Lower Churn', entityB: 'Net Expansion', relationship: 'Retained accounts expanded from $28K to $105K quarterly' },
        ],
        trends: [
          'ARR: $420K → $515K → $640K → $810K',
          'Monthly Churn: 4.2% → 3.1% → 2.4% → 1.8%',
        ],
        keyObservations: [
          'Active customers rose by 92 net accounts from Q1 to Q4.',
          'Net Expansion grew faster (+275%) than headcount customer growth (+65.7%).',
        ],
        unexpectedFindings: [
          'Net Expansion in Q4 ($105K) alone exceeded Q1–Q2 expansion combined ($72K).',
        ],
        mainThemes: [
          { theme: 'Retention Turnaround', weight: 45, description: 'Steady reduction in monthly churn.' },
          { theme: 'Expansion Revenue', weight: 35, description: 'Rapid rise in Net Expansion dollars.' },
          { theme: 'Customer Acquisition', weight: 20, description: 'Consistent addition of active accounts.' },
        ],
        charts: [
          {
            id: 'arr-growth',
            title: 'ARR & Net Expansion Progression ($K)',
            description: 'Quarterly ARR alongside Net Expansion values from the spreadsheet.',
            chartType: 'bar',
            xKey: 'Quarter',
            yKey: 'ARR ($K)',
            unit: '$K',
            data: [
              { label: 'Q1', value: 420, comparison: 28 },
              { label: 'Q2', value: 515, comparison: 44 },
              { label: 'Q3', value: 640, comparison: 68 },
              { label: 'Q4', value: 810, comparison: 105 },
            ],
          },
          {
            id: 'churn-curve',
            title: 'Monthly Churn Rate (%) Decline',
            description: 'Quarter-over-quarter reduction in customer churn.',
            chartType: 'line',
            xKey: 'Quarter',
            yKey: 'Churn %',
            unit: '%',
            data: [
              { label: 'Q1', value: 4.2 },
              { label: 'Q2', value: 3.1 },
              { label: 'Q3', value: 2.4 },
              { label: 'Q4', value: 1.8 },
            ],
          },
        ],
        hasQuantitativeCharts: true,
        dataGroundedDisclaimer:
          'All chart series reflect exact values from the Q1_Q4_Metrics table.',
      },
    },
  },
  {
    id: 'history-railroad',
    category: 'Historical Event',
    title: 'The Iron Link at Promontory Summit',
    description: '1863–1869 construction of the First Transcontinental Railroad.',
    imageKey: 'historical_voyage',
    recommendedMode: 'historical',
    recommendedTone: 'dramatic',
    inputText: `Between 1863 and 1869, two competing railroad companies raced to connect the United States by rail. The Central Pacific built eastward from Sacramento, California across the granite Sierra Nevada mountains, relying heavily on over 10,000 Chinese laborers who carved tunnels with black powder and nitroglycerin. Simultaneously, the Union Pacific laid track westward from Omaha, Nebraska across the Great Plains, employing Civil War veterans and Irish immigrants. On May 10, 1869, the two lines met at Promontory Summit, Utah, shrinking a six-month cross-country journey to roughly one week.`,
    sampleOutput: {
      story: {
        title: 'Two Rails Across a Continent: From Six Months to Seven Days',
        subtitle: 'The six-year engineering race between Sacramento and Omaha that met in Utah',
        introduction:
          'In 1863, crossing the North American continent meant six months by wagon or sea. Six years later, iron rails compressed that expanse into a single week.',
        sections: [
          {
            id: 'h-1',
            heading: '1863: Two Frontiers Begin',
            content:
              'Working from opposite ends of the map, the Central Pacific pushed east from Sacramento, California while the Union Pacific drove west from Omaha, Nebraska.',
            isFactualAnchor: true,
            highlightedConcepts: ['1863', 'Central Pacific', 'Union Pacific', 'Sacramento', 'Omaha'],
          },
          {
            id: 'h-2',
            heading: 'Granite Peaks and Prairie Miles',
            content:
              'Each company faced a distinct trial. Across the Great Plains, Civil War veterans and Irish immigrants laid rapid miles of Union Pacific track. In the Sierra Nevada mountains, over 10,000 Chinese laborers blasted tunnels through solid granite using black powder and nitroglycerin.',
            isFactualAnchor: true,
            highlightedConcepts: ['Sierra Nevada', '10,000 Chinese laborers', 'Great Plains', 'Civil War veterans'],
          },
          {
            id: 'h-3',
            heading: 'May 10, 1869: Promontory Summit',
            content:
              'After six relentless years, the locomotives met nose-to-nose at Promontory Summit, Utah on May 10, 1869—transforming a six-month trek into a journey of roughly one week.',
            isFactualAnchor: true,
            highlightedConcepts: ['May 10, 1869', 'Promontory Summit, Utah', 'one week'],
          },
        ],
        keyTakeaways: [
          'Construction spanned 1863 to May 10, 1869 between Central Pacific (eastward) and Union Pacific (westward).',
          'Over 10,000 Chinese workers engineered the perilous Sierra Nevada mountain pass.',
          'Cross-country travel time fell from roughly six months to one week.',
        ],
        moralOrLesson:
          'Monumental infrastructure is rarely built by a single hero—it is forged by thousands of hands enduring unseen terrain.',
        inputSummary:
          'Historical summary of the First Transcontinental Railroad (1863–1869), contrasting Central Pacific and Union Pacific routes, workforces, and travel-time reduction.',
        extractedFacts: [
          { fact: 'Construction years', sourceValue: '1863–1869' },
          { fact: 'Completion date & place', sourceValue: 'May 10, 1869 · Promontory Summit, Utah' },
          { fact: 'Chinese workforce on Central Pacific', sourceValue: '10,000+ laborers' },
          { fact: 'Travel time transformation', sourceValue: '6 months → ~1 week' },
        ],
        factualVsCreativeNote:
          'Dates, company names, workforce details, and geographic points adhere strictly to the historical input.',
        topicDomain: 'history',
      },
      visual: {
        visualTitle: 'Timeline of the First Transcontinental Railroad',
        visualSubtitle: 'Two converging lines from coast and plains to Promontory Summit',
        recommendedLayout: 'timeline',
        sceneTheme: 'history',
        nodes: [
          {
            id: 'start-1863',
            label: '1863 Charter Launch',
            shortTag: 'Two Endpoints',
            explanation: 'Central Pacific starts in Sacramento; Union Pacific begins in Omaha.',
            category: 'event',
            importance: 3,
            iconHint: 'clock',
            metricBadge: '1863',
            stepOrder: 1,
          },
          {
            id: 'sierra',
            label: 'Sierra Nevada Tunnels',
            shortTag: '10,000+ Workers',
            explanation: 'Chinese laborers carve granite passes with black powder and nitroglycerin.',
            category: 'factor',
            importance: 3,
            iconHint: 'users',
            metricBadge: '10,000+',
            stepOrder: 2,
          },
          {
            id: 'plains',
            label: 'Great Plains Advance',
            shortTag: 'Westward Track',
            explanation: 'Civil War veterans and Irish immigrants build rapidly westward from Nebraska.',
            category: 'factor',
            importance: 2,
            iconHint: 'layers',
            stepOrder: 3,
          },
          {
            id: 'promontory',
            label: 'Promontory Summit Link',
            shortTag: 'May 10, 1869',
            explanation: 'Both rail lines join in Utah, uniting east and west networks.',
            category: 'core',
            importance: 3,
            iconHint: 'target',
            metricBadge: 'May 10, 1869',
            stepOrder: 4,
          },
          {
            id: 'impact',
            label: 'Continental Travel Shift',
            shortTag: '6 Mo → 1 Wk',
            explanation: 'Cross-country transit shrinks from six months to roughly one week.',
            category: 'outcome',
            importance: 3,
            iconHint: 'globe',
            metricBadge: '~7 Days',
            stepOrder: 5,
          },
        ],
        connections: [
          { fromId: 'start-1863', toId: 'sierra', label: 'Central Pacific east', strength: 'primary' },
          { fromId: 'start-1863', toId: 'plains', label: 'Union Pacific west', strength: 'primary' },
          { fromId: 'sierra', toId: 'promontory', label: 'converges at Utah', strength: 'primary' },
          { fromId: 'plains', toId: 'promontory', label: 'converges at Utah', strength: 'primary' },
          { fromId: 'promontory', toId: 'impact', label: 'compresses transit', strength: 'primary' },
        ],
        annotations: [
          { title: 'Dual Engineering Challenge', detail: 'Granite mountain blasting vs. long-distance prairie logistics.', nodeId: 'sierra' },
          { title: '26x Speedup', detail: 'Journey time dropped from ~180 days to ~7 days.', nodeId: 'impact' },
        ],
        keywords: ['1863–1869', 'Central Pacific', 'Union Pacific', 'Sierra Nevada', 'Promontory Summit', 'Sacramento', 'Omaha'],
        illustrationScene: {
          sceneTitle: 'Converging Iron Rails',
          motifType: 'journey',
          elements: [
            { label: 'Sacramento (West)', role: 'Mountain Ascent', shape: 'hexagon', accent: 'amber' },
            { label: 'Promontory Summit', role: 'May 10, 1869 Link', shape: 'diamond', accent: 'coral' },
            { label: 'Omaha (East)', role: 'Plains Advance', shape: 'circle', accent: 'blue' },
          ],
        },
        chartData: {
          hasNumericData: false,
          chartType: 'bar',
          title: '',
          xAxisLabel: '',
          yAxisLabel: '',
          series: [],
        },
      },
      insights: {
        executiveSummary:
          'A six-year dual-front infrastructure competition culminated in a transformative reduction in U.S. continental travel time.',
        patterns: [
          'Geographic contrast dictated engineering strategy and labor specialization across the two lines.',
        ],
        relationships: [
          { entityA: 'Central Pacific', entityB: 'Chinese Laborers', relationship: 'Over 10,000 workers blasted Sierra Nevada granite tunnels' },
          { entityA: 'Union Pacific', entityB: 'Veterans & Irish Immigrants', relationship: 'Laid westward rails across the Great Plains' },
        ],
        trends: ['Cross-country transit compressed from ~6 months to ~1 week by May 10, 1869.'],
        keyObservations: ['Two competing firms converged in Utah after starting in 1863.'],
        unexpectedFindings: ['Explosives innovation (black powder and nitroglycerin) was essential to overcome granite terrain.'],
        mainThemes: [
          { theme: 'Engineering & Terrain', weight: 40, description: 'Mountain tunneling vs. plains track laying.' },
          { theme: 'Immigrant & Veteran Labor', weight: 35, description: 'Diverse workforces building both halves.' },
          { theme: 'Time Compression', weight: 25, description: 'Six months reduced to one week.' },
        ],
        charts: [],
        hasQuantitativeCharts: false,
        dataGroundedDisclaimer:
          'This historical passage contains key dates and workforce scale rather than a multi-point numerical table; insights summarize verified timeline relationships.',
      },
    },
  },
  {
    id: 'moral-lantern',
    category: 'Moral Lesson',
    title: 'The Craftsman’s Shared Lantern',
    description: 'A quiet village parable about generosity brightening one’s own path.',
    imageKey: 'moral_lantern',
    recommendedMode: 'moral',
    recommendedTone: 'inspirational',
    inputText: `In a mountain town without streetlamps, an old woodcarver carried an oil lantern whenever he walked home through the fog. One evening a young apprentice asked why the woodcarver kept his lantern shutter wide open, wasting precious oil to light the path for strangers walking behind him. The woodcarver smiled and pointed down at the muddy stones: when others can see clearly, fewer travelers stumble into him, and merchants carrying grain reach the market safely to trade the next morning.`,
    sampleOutput: {
      story: {
        title: 'The Lantern That Kept Two Paths Safe',
        subtitle: 'Why an old woodcarver never shaded his light on foggy mountain roads',
        introduction:
          'When dusk settled over the lamp-less mountain town, every traveler guarded their own small pool of oil—except the old woodcarver.',
        sections: [
          {
            id: 'm-1',
            heading: 'A Question in the Fog',
            content:
              'Walking home one misty evening, the woodcarver swung his oil lantern with its shutter wide open. His young apprentice frowned at the bright flame spilling across the cobbles. Why waste hard-earned oil lighting the way for strangers trailing behind?',
            isFactualAnchor: true,
            highlightedConcepts: ['oil lantern', 'open shutter', 'apprentice'],
          },
          {
            id: 'm-2',
            heading: 'What the Stones Revealed',
            content:
              'The woodcarver paused and pointed to the slick, muddy stones beneath their boots. A wider circle of light meant fellow walkers kept their footing instead of colliding into him in the dark—and the grain merchants walking that same road arrived safely at dawn’s market.',
            isFactualAnchor: true,
            highlightedConcepts: ['muddy stones', 'grain merchants', 'morning market'],
          },
        ],
        keyTakeaways: [
          'Opening the lantern shutter protects both the carrier and surrounding travelers.',
          'Helping neighbors navigate safely supports the whole town’s morning trade.',
        ],
        moralOrLesson:
          'Light shared generously never diminishes the flame—it makes the common road safer for everyone, including yourself.',
        inputSummary:
          'Parable of an old woodcarver explaining to his apprentice why leaving his lantern shutter open helps both strangers and the local market.',
        extractedFacts: [
          { fact: 'Setting', sourceValue: 'Mountain town without streetlamps' },
          { fact: 'Core conflict', sourceValue: 'Apprentice questions sharing lantern light' },
          { fact: 'Practical benefit', sourceValue: 'Fewer collisions & safe grain merchants' },
        ],
        factualVsCreativeNote:
          'Narrative pacing stays faithful to every character and detail in your parable.',
        topicDomain: 'moral',
      },
      visual: {
        visualTitle: 'Shared Light & Mutual Safety Cycle',
        visualSubtitle: 'How one open lantern strengthens an entire mountain community',
        recommendedLayout: 'mindmap',
        sceneTheme: 'moral',
        nodes: [
          {
            id: 'lantern',
            label: 'Open Oil Lantern',
            shortTag: 'Core Choice',
            explanation: 'The woodcarver refuses to narrow his lantern shutter despite the fog.',
            category: 'core',
            importance: 3,
            iconHint: 'lightbulb',
            stepOrder: 1,
          },
          {
            id: 'safety',
            label: 'Clear Footing',
            shortTag: 'No Collisions',
            explanation: 'Travelers see muddy stones clearly and avoid bumping into the carrier.',
            category: 'outcome',
            importance: 2,
            iconHint: 'shield',
            stepOrder: 2,
          },
          {
            id: 'trade',
            label: 'Safe Grain Merchants',
            shortTag: 'Market Vitality',
            explanation: 'Merchants reach the village safely to trade the next morning.',
            category: 'outcome',
            importance: 2,
            iconHint: 'users',
            stepOrder: 3,
          },
          {
            id: 'lesson',
            label: 'Shared Prosperity',
            shortTag: 'Moral',
            explanation: 'Generosity creates a safer environment that protects the giver too.',
            category: 'character',
            importance: 3,
            iconHint: 'sparkles',
            stepOrder: 4,
          },
        ],
        connections: [
          { fromId: 'lantern', toId: 'safety', label: 'illuminates stones', strength: 'primary' },
          { fromId: 'lantern', toId: 'trade', label: 'guides merchants', strength: 'primary' },
          { fromId: 'safety', toId: 'lesson', label: 'protects giver', strength: 'secondary' },
          { fromId: 'trade', toId: 'lesson', label: 'sustains town', strength: 'primary' },
        ],
        annotations: [
          { title: 'Enlightened Self-Interest', detail: 'Sharing light prevents collisions on narrow foggy paths.', nodeId: 'safety' },
        ],
        keywords: ['Lantern', 'Woodcarver', 'Apprentice', 'Fog', 'Merchants', 'Generosity'],
        illustrationScene: {
          sceneTitle: 'Lantern Radius',
          motifType: 'balance',
          elements: [
            { label: 'Lantern Flame', role: 'Source of Light', shape: 'circle', accent: 'amber' },
            { label: 'Muddy Path', role: 'Shared Terrain', shape: 'wave', accent: 'blue' },
            { label: 'Village Market', role: 'Mutual Benefit', shape: 'hexagon', accent: 'emerald' },
          ],
        },
        chartData: {
          hasNumericData: false,
          chartType: 'bar',
          title: '',
          xAxisLabel: '',
          yAxisLabel: '',
          series: [],
        },
      },
      insights: {
        executiveSummary:
          'The parable illustrates positive externalities: a small private cost (keeping a shutter open) yields collective safety and economic continuity.',
        patterns: ['Circular reciprocity: protecting strangers directly protects the woodcarver.'],
        relationships: [
          { entityA: 'Woodcarver', entityB: 'Apprentice', relationship: 'Mentors through real-world consequence rather than scolding' },
          { entityA: 'Open Lantern', entityB: 'Morning Market', relationship: 'Enables grain merchants to arrive safely' },
        ],
        trends: ['Shift from scarcity mindset (saving oil) to abundance mindset (shared visibility).'],
        keyObservations: ['Concrete physical reasoning grounds the moral lesson.'],
        unexpectedFindings: ['Even in a simple folk story, economic interdependence appears via the grain merchants.'],
        mainThemes: [
          { theme: 'Generosity & Safety', weight: 55, description: 'Shared light protects everyone.' },
          { theme: 'Mentorship', weight: 25, description: 'Apprentice learns practical wisdom.' },
          { theme: 'Community Trade', weight: 20, description: 'Safe roads enable morning commerce.' },
        ],
        charts: [],
        hasQuantitativeCharts: false,
        dataGroundedDisclaimer:
          'Qualitative narrative input with no numerical table; insights reflect thematic structure.',
      },
    },
  },
  {
    id: 'random-urban-trees',
    category: 'Random Paragraph',
    title: 'Urban Canopies & City Cooling',
    description: 'How street trees reduce summer heat islands and stormwater runoff.',
    imageKey: 'fictional_world',
    recommendedMode: 'fictional',
    recommendedTone: 'emotional',
    inputText: `Studies in dense metropolitan neighborhoods show that shaded streets lined with mature trees can feel 5 to 9 degrees Fahrenheit cooler at pedestrian height than treeless asphalt blocks. Beyond shade, tree canopies intercept heavy summer rain, slowing stormwater runoff before it overwhelms city drains, while roots filter pollutants from street water.`,
    sampleOutput: {
      story: {
        title: 'The Block Where the Oaks Remembered Rain',
        subtitle: 'A story of two neighboring streets during an August heatwave',
        introduction:
          'On Cedar Avenue, afternoon shadows stretched like cool silk; one block over on bare asphalt, heat shimmered off every curb.',
        sections: [
          {
            id: 'u-1',
            heading: 'Nine Degrees of Breathing Room',
            content:
              'Maya stepped from the sun-baked intersection onto Cedar Avenue and felt the air shift immediately. Under the mature street canopy, shaded sidewalks commonly stay 5 to 9 degrees Fahrenheit cooler at street level than treeless asphalt blocks.',
            isFactualAnchor: true,
            highlightedConcepts: ['5 to 9 degrees Fahrenheit cooler', 'mature trees', 'asphalt blocks'],
          },
          {
            id: 'u-2',
            heading: 'Catching the Sudden Cloudburst',
            content:
              'When an evening storm broke, the oaks went quietly to work again—leaves intercepting heavy rainfall to slow stormwater before it flooded city drains, while deep roots filtered street pollutants underground.',
            isFactualAnchor: true,
            highlightedConcepts: ['intercept heavy summer rain', 'stormwater runoff', 'filter pollutants'],
          },
        ],
        keyTakeaways: [
          'Mature street tree canopies cool pedestrian air by 5–9°F compared to treeless asphalt.',
          'Leaves slow stormwater surge while roots filter urban runoff pollutants.',
        ],
        moralOrLesson:
          'Living infrastructure works quietly in two seasons at once—cooling the dry days and softening the storms.',
        inputSummary:
          'Summary of urban tree canopy benefits: 5–9°F street-level cooling, rainfall interception, stormwater delay, and root pollutant filtration.',
        extractedFacts: [
          { fact: 'Pedestrian-level cooling range', sourceValue: '5–9°F cooler' },
          { fact: 'Hydrological benefit', sourceValue: 'Intercepts rain & slows runoff' },
        ],
        factualVsCreativeNote:
          'Maya and Cedar Avenue are fictional narrative characters; cooling range (5–9°F) and hydrological mechanisms come directly from your paragraph.',
        topicDomain: 'science',
      },
      visual: {
        visualTitle: 'Urban Canopy Microclimate System',
        visualSubtitle: 'Thermal cooling and stormwater filtration on city streets',
        recommendedLayout: 'infographic',
        sceneTheme: 'nature',
        nodes: [
          {
            id: 'canopy',
            label: 'Mature Tree Canopy',
            shortTag: 'Living Umbrella',
            explanation: 'Intercepts direct solar radiation and heavy summer rainfall above the street.',
            category: 'core',
            importance: 3,
            iconHint: 'leaf',
            stepOrder: 1,
          },
          {
            id: 'cooling',
            label: 'Pedestrian Cooling',
            shortTag: '5–9°F Cooler',
            explanation: 'Shaded streets stay noticeably cooler at walking height than bare asphalt.',
            category: 'outcome',
            importance: 3,
            iconHint: 'sun',
            metricBadge: '5–9°F',
            stepOrder: 2,
          },
          {
            id: 'runoff',
            label: 'Slowed Stormwater',
            shortTag: 'Drain Relief',
            explanation: 'Canopies delay sudden rain surges before they overwhelm city drains.',
            category: 'outcome',
            importance: 2,
            iconHint: 'water',
            stepOrder: 3,
          },
          {
            id: 'roots',
            label: 'Root Filtration',
            shortTag: 'Cleaner Water',
            explanation: 'Underground root systems filter street pollutants from runoff.',
            category: 'factor',
            importance: 2,
            iconHint: 'shield',
            stepOrder: 4,
          },
        ],
        connections: [
          { fromId: 'canopy', toId: 'cooling', label: 'casts shade', strength: 'primary' },
          { fromId: 'canopy', toId: 'runoff', label: 'intercepts rain', strength: 'primary' },
          { fromId: 'runoff', toId: 'roots', label: 'passes to soil', strength: 'secondary' },
        ],
        annotations: [
          { title: 'Dual Climate Buffer', detail: 'Trees mitigate both extreme heat and flash stormwater.', nodeId: 'canopy' },
        ],
        keywords: ['Urban Heat Island', '5–9°F', 'Canopy', 'Stormwater', 'Filtration'],
        illustrationScene: {
          sceneTitle: 'Street Canopy Ecosystem',
          motifType: 'cycle',
          elements: [
            { label: 'Sun Shade', role: '5–9°F Cooling', shape: 'circle', accent: 'amber' },
            { label: 'Leaf Canopy', role: 'Rain Interception', shape: 'hexagon', accent: 'emerald' },
            { label: 'Root Zone', role: 'Pollutant Filter', shape: 'wave', accent: 'blue' },
          ],
        },
        chartData: {
          hasNumericData: false,
          chartType: 'bar',
          title: '',
          xAxisLabel: '',
          yAxisLabel: '',
          series: [],
        },
      },
      insights: {
        executiveSummary:
          'Mature urban trees act as multi-benefit municipal infrastructure, simultaneously lowering street temperatures and buffering drainage systems.',
        patterns: ['Single biological asset (tree canopy + roots) solves thermal and water challenges together.'],
        relationships: [
          { entityA: 'Tree Canopy', entityB: 'Asphalt Heat', relationship: 'Reduces pedestrian-level temperature by 5–9°F' },
          { entityA: 'Tree Roots', entityB: 'Street Pollutants', relationship: 'Filters contaminants from stormwater' },
        ],
        trends: ['Multi-layer action from leaves (above) to roots (below).'],
        keyObservations: ['Cooling is measured specifically at pedestrian height.'],
        unexpectedFindings: ['Canopy interception matters before water ever touches the pavement.'],
        mainThemes: [
          { theme: 'Thermal Cooling', weight: 50, description: '5–9°F shade benefit.' },
          { theme: 'Stormwater Buffer', weight: 30, description: 'Rain interception and drain protection.' },
          { theme: 'Water Filtration', weight: 20, description: 'Root-zone pollutant capture.' },
        ],
        charts: [],
        hasQuantitativeCharts: false,
        dataGroundedDisclaimer: 'Range values (5–9°F) preserved directly from input.',
      },
    },
  },
  {
    id: 'educational-compound',
    category: 'Educational Concept',
    title: 'The Quiet Power of Compounding',
    description: 'How modest 8% annual compounding doubles over 9-year intervals.',
    imageKey: 'visual_atlas',
    recommendedMode: 'childrens',
    recommendedTone: 'inspirational',
    inputText: `Compound interest earns returns not only on the original deposit (principal) but also on previously accumulated interest. Starting with $1,000 at an 8% annual return (without extra deposits), your balance reaches roughly $1,469 in Year 5, $2,159 in Year 10, $4,661 in Year 20, and $10,063 in Year 30—showing why starting early outweighs trying to catch up later.`,
    sampleOutput: {
      story: {
        title: 'The Snowball Garden That Grew While Sleeping',
        subtitle: 'Watch $1,000 at 8% grow from a small seedling to $10,063 over thirty winters',
        introduction:
          'Imagine planting a magical coin garden where every new coin also sprouts its own tiny seeds the following spring.',
        sections: [
          {
            id: 'e-1',
            heading: 'Year 0 to Year 10: Patient Sprouts',
            content:
              'You begin with $1,000 tucked neatly into the soil at 8% growth each year. By Year 5, the garden holds $1,469. By Year 10, it has more than doubled to $2,159—not because you added more coins, but because yesterday’s growth started growing too.',
            isFactualAnchor: true,
            highlightedConcepts: ['$1,000', '8% annual return', '$1,469', '$2,159'],
          },
          {
            id: 'e-2',
            heading: 'Year 20 to Year 30: The Big Canopy',
            content:
              'Here comes the surprise: by Year 20 the same untouched $1,000 blooms to $4,661, and by Year 30 it reaches $10,063—over ten times its starting size!',
            isFactualAnchor: true,
            highlightedConcepts: ['$4,661 in Year 20', '$10,063 in Year 30'],
          },
        ],
        keyTakeaways: [
          'Compound growth earns returns on both original principal and past returns.',
          'At 8% annually, $1,000 becomes $1,469 (Yr 5) → $2,159 (Yr 10) → $4,661 (Yr 20) → $10,063 (Yr 30).',
        ],
        moralOrLesson:
          'Small habits and early starts look modest at first, yet time turns steady patience into remarkable growth.',
        inputSummary:
          'Explanation of compound interest using a $1,000 principal at 8% annual return across Years 5, 10, 20, and 30.',
        extractedFacts: [
          { fact: 'Initial principal', sourceValue: '$1,000 at 8%/yr' },
          { fact: 'Year 10 balance', sourceValue: '$2,159' },
          { fact: 'Year 20 balance', sourceValue: '$4,661' },
          { fact: 'Year 30 balance', sourceValue: '$10,063' },
        ],
        factualVsCreativeNote:
          'The "coin garden" metaphor makes compounding accessible for young readers while all dollar milestones match the input table.',
        topicDomain: 'education',
      },
      visual: {
        visualTitle: 'Exponential Growth Curve ($1,000 at 8%)',
        visualSubtitle: 'Milestone progression over 30 years without extra deposits',
        recommendedLayout: 'infographic',
        sceneTheme: 'business',
        nodes: [
          {
            id: 'yr0',
            label: 'Year 0: $1,000 Start',
            shortTag: 'Principal',
            explanation: 'Original deposit begins compounding at 8% per year.',
            category: 'core',
            importance: 3,
            iconHint: 'sparkles',
            metricBadge: '$1,000',
            stepOrder: 1,
          },
          {
            id: 'yr5',
            label: 'Year 5: $1,469',
            shortTag: 'Early Gain',
            explanation: 'First $469 earned purely from compounded interest.',
            category: 'factor',
            importance: 2,
            iconHint: 'chart',
            metricBadge: '$1,469',
            stepOrder: 2,
          },
          {
            id: 'yr10',
            label: 'Year 10: $2,159',
            shortTag: 'Doubled+',
            explanation: 'Crosses twice the starting principal.',
            category: 'factor',
            importance: 2,
            iconHint: 'zap',
            metricBadge: '$2,159',
            stepOrder: 3,
          },
          {
            id: 'yr20',
            label: 'Year 20: $4,661',
            shortTag: 'Acceleration',
            explanation: 'Gains in the second decade exceed the entire first decade.',
            category: 'factor',
            importance: 3,
            iconHint: 'target',
            metricBadge: '$4,661',
            stepOrder: 4,
          },
          {
            id: 'yr30',
            label: 'Year 30: $10,063',
            shortTag: '10x Milestone',
            explanation: 'Over half of the final balance was generated in the last 10 years alone.',
            category: 'outcome',
            importance: 3,
            iconHint: 'lightbulb',
            metricBadge: '$10,063',
            stepOrder: 5,
          },
        ],
        connections: [
          { fromId: 'yr0', toId: 'yr5', label: '+8% / yr', strength: 'primary' },
          { fromId: 'yr5', toId: 'yr10', label: 'compounds', strength: 'primary' },
          { fromId: 'yr10', toId: 'yr20', label: 'accelerates', strength: 'primary' },
          { fromId: 'yr20', toId: 'yr30', label: 'surges >10x', strength: 'primary' },
        ],
        annotations: [
          { title: 'Back-Loaded Gains', detail: 'Years 20–30 add $5,402—more than the first 20 years combined.', nodeId: 'yr30' },
        ],
        keywords: ['Principal', '8% Return', 'Compounding', 'Time Horizon', '$10,063'],
        illustrationScene: {
          sceneTitle: 'Compounding Curve',
          motifType: 'growth',
          elements: [
            { label: 'Yr 0 ($1K)', role: 'Seed', shape: 'circle', accent: 'blue' },
            { label: 'Yr 10 ($2.1K)', role: 'Sprout', shape: 'pill', accent: 'violet' },
            { label: 'Yr 20 ($4.6K)', role: 'Momentum', shape: 'hexagon', accent: 'amber' },
            { label: 'Yr 30 ($10K)', role: 'Canopy', shape: 'diamond', accent: 'emerald' },
          ],
        },
        chartData: {
          hasNumericData: true,
          chartType: 'line',
          title: '$1,000 Compounding at 8% Annual Return',
          xAxisLabel: 'Year',
          yAxisLabel: 'Balance ($)',
          series: [
            { name: 'Year 0', value: 1000, unit: '$' },
            { name: 'Year 5', value: 1469, unit: '$' },
            { name: 'Year 10', value: 2159, unit: '$' },
            { name: 'Year 20', value: 4661, unit: '$' },
            { name: 'Year 30', value: 10063, unit: '$' },
          ],
        },
      },
      insights: {
        executiveSummary:
          'Compound growth exhibits steep exponential acceleration in later decades: more than half of the 30-year gain arrives after Year 20.',
        patterns: ['Non-linear growth curve at fixed 8% rate.'],
        relationships: [
          { entityA: 'Time Horizon', entityB: 'Total Return', relationship: 'Each 10-year block generates larger dollar gains than the previous block' },
        ],
        trends: ['$1,000 → $1,469 → $2,159 → $4,661 → $10,063'],
        keyObservations: [
          'First 10 years add $1,159; Years 20–30 add $5,402.',
        ],
        unexpectedFindings: [
          'Without depositing a single extra dollar, the final balance exceeds 10x the initial $1,000.',
        ],
        mainThemes: [
          { theme: 'Time Leverage', weight: 60, description: 'Later decades generate the largest gains.' },
          { theme: 'Interest-on-Interest', weight: 40, description: 'Accumulated returns compound on themselves.' },
        ],
        charts: [
          {
            id: 'compound-curve',
            title: '30-Year Compound Balance ($)',
            description: 'Exact milestone balances from the input at 8% annual return.',
            chartType: 'area',
            xKey: 'Year',
            yKey: 'Balance ($)',
            unit: '$',
            data: [
              { label: 'Year 0', value: 1000 },
              { label: 'Year 5', value: 1469 },
              { label: 'Year 10', value: 2159 },
              { label: 'Year 20', value: 4661 },
              { label: 'Year 30', value: 10063 },
            ],
          },
        ],
        hasQuantitativeCharts: true,
        dataGroundedDisclaimer: 'All balance checkpoints match your exact input values.',
      },
    },
  },
];
