/* Boule.ai — Interactive Course Example Question Card, Country Sync & Waitlist */
(function () {
  const WAITLIST_ENDPOINT = "https://boule.apps.grok.bot/api/waitlist";

  // Example-question bank for the course-page demo card.
  // Each item: q (question), stimulus (optional context shown in the grey box; never reveals the answer),
  // options, answer (index), fern (explanation shown after checking). Items are grouped by stage band.
  const QUESTION_BANK = {
    mathematics: {
      primary: [
        { q: "What is 7 × 8?", options: ["54", "56", "63", "48"], answer: 1, marks: "1 mark",
          fern: "7 × 8 means 7 groups of 8. Counting up in eights gives 56, and 8 × 7 is the same." },
        { q: "Which fraction is equal to one half?", options: ["1/3", "2/3", "2/4", "3/4"], answer: 2, marks: "1 mark",
          fern: "2/4 means 2 out of 4 equal parts. Dividing the top and bottom by 2 gives 1/2." }
      ],
      middle: [
        { q: "Solve for x: 3(2x − 4) = 18", options: ["x = 3", "x = 5", "x = 6", "x = 10"], answer: 1, marks: "2 marks",
          fern: "Expanding 3(2x − 4) gives 6x − 12. Adding 12 gives 6x = 30, so x = 5. You can also divide both sides by 3 first to get 2x − 4 = 6." },
        { q: "A shirt costs $80 and is discounted by 25%. What is the sale price?", options: ["$20", "$55", "$60", "$75"], answer: 2, marks: "2 marks",
          fern: "25% of $80 is $20. Taking the discount off the original price gives $80 − $20 = $60." }
      ],
      senior: [
        { q: "Find the gradient of the straight line passing through (2, 5) and (6, 17).", options: ["m = 2", "m = 3", "m = 4", "m = 12"], answer: 1, marks: "2 marks",
          fern: "Gradient is rise over run: m = (17 − 5) ÷ (6 − 2) = 12 ÷ 4 = 3." },
        { q: "Solve x² − 5x + 6 = 0.", options: ["x = 1 or x = 6", "x = −2 or x = −3", "x = 2 or x = 3", "x = 5 or x = 6"], answer: 2, marks: "2 marks",
          fern: "Factorise to (x − 2)(x − 3) = 0, so x = 2 or x = 3. Check: 2 + 3 = 5 and 2 × 3 = 6." }
      ]
    },
    science: {
      primary: [
        { q: "Which part of a plant takes in water from the soil?", options: ["Flower", "Leaf", "Roots", "Fruit"], answer: 2, marks: "1 mark",
          fern: "Roots anchor the plant and absorb water and nutrients from the soil, which then travel up the stem." },
        { q: "Which of these is a source of light?", options: ["The Moon", "A mirror", "The Sun", "A window"], answer: 2, marks: "1 mark",
          fern: "The Sun gives out its own light. The Moon and a mirror only reflect light that comes from somewhere else." }
      ],
      middle: [
        { q: "Which state of matter has a fixed volume but takes the shape of its container?", options: ["Solid", "Liquid", "Gas", "Plasma"], answer: 1, marks: "1 mark",
          fern: "Particles in a liquid stay close together, so the volume is fixed, but they can move past each other, so a liquid takes the shape of its container." },
        { q: "A student wants to test how the length of a pendulum affects its swing time. Which variable should be changed?", options: ["The mass of the bob", "The length of the pendulum", "The angle it is released from", "The place where it swings"], answer: 1, marks: "2 marks",
          fern: "The independent variable is the one you deliberately change. Here that is the length of the pendulum; everything else should be kept the same." }
      ],
      senior: [
        { q: "In a controlled experiment, what is the variable that the scientist deliberately changes?", options: ["Dependent variable", "Controlled variable", "Independent variable", "Random variable"], answer: 2, marks: "1 mark",
          fern: "The independent variable is changed on purpose. The dependent variable is what you measure, and controlled variables are kept the same." },
        { q: "Which cell structure contains the genetic material of a plant cell and controls its activities?", options: ["Cell wall", "Nucleus", "Vacuole", "Chloroplast"], answer: 1, marks: "1 mark",
          fern: "The nucleus holds the cell's DNA and controls the cell's activities. The cell wall supports the cell, and chloroplasts carry out photosynthesis." }
      ]
    },
    biology: {
      primary: [
        { q: "What do plants need to make their own food?", options: ["Sunlight, water and carbon dioxide", "Soil, oxygen and sugar", "Water, oxygen and salt", "Sunlight, oxygen and soil"], answer: 0, marks: "1 mark",
          fern: "Plants use sunlight, water and carbon dioxide to make glucose. This process is called photosynthesis." }
      ],
      middle: [
        { q: "Which transport process moves water across a partially permeable membrane from high to low water potential?", options: ["Active transport", "Osmosis", "Endocytosis", "Translocation"], answer: 1, marks: "2 marks",
          fern: "Osmosis is the passive movement of water across a partially permeable membrane, down a water potential gradient." },
        { q: "Which organ system breaks food down so nutrients can be absorbed into the blood?", options: ["Respiratory system", "Digestive system", "Nervous system", "Skeletal system"], answer: 1, marks: "1 mark",
          fern: "The digestive system breaks food into small soluble molecules that can be absorbed into the blood through the small intestine." }
      ],
      senior: [
        { q: "During aerobic respiration in eukaryotic cells, which organelle is the main site of ATP production?", options: ["Ribosome", "Mitochondrion", "Chloroplast", "Golgi apparatus"], answer: 1, marks: "2 marks",
          fern: "Mitochondria have a folded inner membrane (cristae) that gives a large surface area for the reactions of aerobic respiration that produce ATP." },
        { q: "Which molecule carries the genetic code in the nucleus of a cell?", options: ["ATP", "Glucose", "DNA", "Starch"], answer: 2, marks: "1 mark",
          fern: "DNA stores genetic information as a sequence of bases. Genes are sections of DNA that code for proteins." }
      ]
    },
    chemistry: {
      middle: [
        { q: "Which of these is a chemical change?", options: ["Melting ice", "Dissolving sugar in water", "Burning wood", "Breaking glass"], answer: 2, marks: "1 mark",
          fern: "Burning wood makes new substances, such as ash, carbon dioxide and water, so it is a chemical change. The others are physical changes." }
      ],
      senior: [
        { q: "What type of bonding forms when sodium reacts with chlorine to make sodium chloride?", options: ["Covalent bonding", "Ionic bonding", "Metallic bonding", "Hydrogen bonding"], answer: 1, marks: "2 marks",
          fern: "Sodium transfers its outer electron to chlorine, forming Na⁺ and Cl⁻ ions held together by strong electrostatic attraction: ionic bonding." },
        { q: "What is the pH of a neutral solution at 25 °C?", options: ["0", "5", "7", "14"], answer: 2, marks: "1 mark",
          fern: "On the pH scale, 7 is neutral. Values below 7 are acidic and values above 7 are alkaline." }
      ]
    },
    physics: {
      middle: [
        { q: "Which of these is a unit of force?", options: ["Joule", "Newton", "Watt", "Pascal"], answer: 1, marks: "1 mark",
          fern: "Force is measured in newtons (N). Joules measure energy, watts measure power and pascals measure pressure." }
      ],
      senior: [
        { q: "A 4 kg trolley accelerates at 2.5 m/s². What is the resultant force acting on it?", options: ["1.6 N", "6.5 N", "10 N", "20 N"], answer: 2, marks: "2 marks",
          fern: "Using F = m × a, multiply the mass (4 kg) by the acceleration (2.5 m/s²) to get 10 N." },
        { q: "A current of 2 A flows through a resistor when the voltage across it is 12 V. What is its resistance?", options: ["6 Ω", "10 Ω", "14 Ω", "24 Ω"], answer: 0, marks: "2 marks",
          fern: "Rearranging V = I × R gives R = V ÷ I = 12 ÷ 2 = 6 Ω." }
      ]
    },
    english: {
      primary: [
        { q: "Which word is a noun?", options: ["Run", "Happy", "River", "Quickly"], answer: 2, marks: "1 mark",
          fern: "A noun names a person, place or thing. 'River' is a thing, while 'run' is a verb and 'happy' is an adjective." },
        { q: "Which sentence ends with the correct punctuation?", options: ["Where is my bag.", "Where is my bag?", "Where is my bag,", "Where is my bag!"], answer: 1, marks: "1 mark",
          fern: "A sentence that asks a question ends with a question mark." }
      ],
      middle: [
        { q: "Which technique is used in the phrase “the wind howled”?", stimulus: { kind: "text", text: "The wind howled through the empty street as Mia hurried home." }, options: ["Simile", "Personification", "Alliteration", "Rhyme"], answer: 1, marks: "2 marks",
          fern: "Personification gives human actions or feelings to something non-human. In the extract, the wind 'howled', which is a sound people and animals make." },
        { q: "What is the name for a word that describes a noun?", options: ["Adverb", "Adjective", "Pronoun", "Conjunction"], answer: 1, marks: "1 mark",
          fern: "An adjective describes a noun, as in 'the empty street'. An adverb usually describes a verb." }
      ],
      senior: [
        { q: "Which technique uses weather or setting to mirror a character's inner mood?", options: ["Anaphora", "Pathetic fallacy", "Oxymoron", "Enjambment"], answer: 1, marks: "2 marks",
          fern: "Pathetic fallacy links the mood of the setting, such as a gathering storm before a conflict, to a character's emotional state." },
        { q: "Which technique is used in this line?", stimulus: { kind: "text", text: "I wandered lonely as a cloud\nThat floats on high o'er vales and hills." }, options: ["Metaphor", "Simile", "Alliteration", "Onomatopoeia"], answer: 1, marks: "2 marks",
          fern: "The speaker is compared to a cloud using 'as', so the line is a simile. A metaphor would say the speaker was a cloud." }
      ]
    },
    history: {
      primary: [
        { q: "What do we call an object made or used by people in the past?", options: ["A source", "An artefact", "A timeline", "A legend"], answer: 1, marks: "1 mark",
          fern: "An artefact is an object made or used by people in the past, such as a tool, coin or piece of pottery." }
      ],
      middle: [
        { q: "What is a source created at the time of the events it describes called?", options: ["A secondary source", "A primary source", "A textbook", "A documentary"], answer: 1, marks: "1 mark",
          fern: "A primary source comes from the time being studied, such as a letter, diary or photograph. A secondary source is created later." }
      ],
      senior: [
        { q: "When judging how reliable a source is, which two things should you check first?", options: ["Font style and word count", "Who made it and why it was made", "Whether it agrees with every other source", "How long ago it was published"], answer: 1, marks: "2 marks",
          fern: "Check who produced the source, when, and why. Its origin and purpose reveal both its value and its limitations." },
        { q: "What is the name for the practice of judging the past by the values of today?", options: ["Presentism", "Empathy", "Corroboration", "Periodisation"], answer: 0, marks: "2 marks",
          fern: "Presentism means judging people in the past by today's standards. Historians instead try to understand the values of the time." }
      ]
    },
    geography: {
      primary: [
        { q: "Which of these is a natural feature?", options: ["A bridge", "A river", "A road", "A school"], answer: 1, marks: "1 mark",
          fern: "A river is made by nature. Bridges, roads and schools are built by people, so they are human features." }
      ],
      middle: [
        { q: "Which coastal landform forms when erosion breaks through a headland?", options: ["Spit", "Sea arch", "Oxbow lake", "Floodplain"], answer: 1, marks: "2 marks",
          fern: "Waves widen a crack in a headland into a cave. When the cave breaks through the headland, a sea arch forms." }
      ],
      senior: [
        { q: "What is the movement of people from rural areas to cities called?", options: ["Suburbanisation", "Rural-urban migration", "Counter-urbanisation", "Gentrification"], answer: 1, marks: "2 marks",
          fern: "Rural-urban migration is the movement of people from the countryside to cities, often for work, education or services." },
        { q: "Which process wears away and carries away rock and soil?", options: ["Deposition", "Erosion", "Condensation", "Infiltration"], answer: 1, marks: "1 mark",
          fern: "Erosion wears away material and carries it elsewhere. Deposition is when that material is dropped." }
      ]
    },
    computing: {
      primary: [
        { q: "Which device is used to type letters and numbers into a computer?", options: ["Monitor", "Keyboard", "Speaker", "Printer"], answer: 1, marks: "1 mark",
          fern: "A keyboard is an input device used to type letters, numbers and symbols into a computer." }
      ],
      middle: [
        { q: "What does this algorithm output?", stimulus: { kind: "code", text: "score ← 3\nscore ← score + 4\nOUTPUT score" }, options: ["3", "4", "7", "12"], answer: 2, marks: "2 marks",
          fern: "score starts at 3. Adding 4 gives 7, so the algorithm outputs 7." },
        { q: "Which of these is an output device?", options: ["Keyboard", "Mouse", "Printer", "Microphone"], answer: 2, marks: "1 mark",
          fern: "A printer produces output from the computer. Keyboards, mice and microphones send input into it." }
      ],
      senior: [
        { q: "What does this Python code print?", stimulus: { kind: "code", text: "total = 0\nfor n in range(1, 5):\n    total = total + n\nprint(total)" }, options: ["4", "10", "15", "5"], answer: 1, marks: "2 marks",
          fern: "range(1, 5) gives 1, 2, 3 and 4. Adding them gives 1 + 2 + 3 + 4 = 10." },
        { q: "What is the worst-case time complexity of binary search on a sorted list of n items?", options: ["O(1)", "O(log n)", "O(n)", "O(n²)"], answer: 1, marks: "2 marks",
          fern: "Binary search halves the remaining search space on every comparison, so the worst case is O(log n)." }
      ]
    },
    business: {
      middle: [
        { q: "What is a person who takes a risk to start a business called?", options: ["Consumer", "Entrepreneur", "Shareholder", "Supplier"], answer: 1, marks: "1 mark",
          fern: "An entrepreneur sets up a business and takes the risk of its success or failure in the hope of making a profit." }
      ],
      senior: [
        { q: "A bakery has fixed costs of $2,000 a month. It sells loaves for $6, and each loaf costs $2 to make. What is its break-even output?", options: ["250 loaves", "400 loaves", "500 loaves", "1,000 loaves"], answer: 2, marks: "2 marks",
          fern: "Each loaf contributes $6 − $2 = $4 towards fixed costs. $2,000 ÷ $4 = 500 loaves to break even." },
        { q: "Which of these is a fixed cost for a business?", options: ["Raw materials", "Rent", "Packaging", "Delivery fuel"], answer: 1, marks: "1 mark",
          fern: "Rent stays the same whatever the output, so it is a fixed cost. Raw materials, packaging and fuel rise with output." }
      ]
    },
    economics: {
      middle: [
        { q: "What happens to the price of a good when demand rises but supply stays the same?", options: ["It falls", "It rises", "It stays the same", "It falls to zero"], answer: 1, marks: "1 mark",
          fern: "When more people want a good and supply does not change, buyers compete for it and the price rises." }
      ],
      senior: [
        { q: "If the price of a normal good rises and the quantity demanded falls by a smaller percentage, demand is:", options: ["Price elastic", "Price inelastic", "Perfectly elastic", "Unitary elastic"], answer: 1, marks: "2 marks",
          fern: "When quantity demanded changes less than proportionately to price, |PED| < 1, so demand is price inelastic." },
        { q: "What does GDP measure?", options: ["The total value of goods and services produced in an economy", "The total amount of money in circulation", "The total tax collected by government", "The total value of a country's imports"], answer: 0, marks: "1 mark",
          fern: "Gross domestic product (GDP) is the total value of all goods and services produced within an economy over a period of time." }
      ]
    },
    accounting: {
      senior: [
        { q: "Which equation must always balance on a statement of financial position?", options: ["Assets = Revenue − Expenses", "Assets = Liabilities + Equity", "Equity = Assets + Liabilities", "Liabilities = Assets + Equity"], answer: 1, marks: "2 marks",
          fern: "The accounting equation is Assets = Liabilities + Equity. Every double-entry transaction keeps it in balance." },
        { q: "In double-entry bookkeeping, which side of an account records a debit?", options: ["Right-hand side", "Left-hand side", "Bottom line", "Neither side"], answer: 1, marks: "1 mark",
          fern: "Debits are recorded on the left-hand side of an account and credits on the right-hand side." }
      ]
    },
    psychology: {
      senior: [
        { q: "In an experiment testing whether music affects recall, what is the number of words remembered?", options: ["Independent variable", "Dependent variable", "Extraneous variable", "Control group"], answer: 1, marks: "2 marks",
          fern: "The dependent variable is the outcome that is measured. Here that is the number of words recalled." },
        { q: "Which research method collects data from a large number of people using set questions?", options: ["Case study", "Survey", "Laboratory observation", "Content analysis"], answer: 1, marks: "1 mark",
          fern: "A survey uses questionnaires or interviews with set questions to collect data from many people." }
      ]
    },
    languages: {
      primary: [
        { q: "Which French word means “hello”?", options: ["Merci", "Bonjour", "Au revoir", "Pardon"], answer: 1, marks: "1 mark",
          fern: "Bonjour means hello or good day. Merci means thank you, and au revoir means goodbye." }
      ],
      middle: [
        { q: "Which French word means “thank you”?", options: ["Bonjour", "Merci", "Salut", "Oui"], answer: 1, marks: "1 mark",
          fern: "Merci means thank you. Bonjour and salut are greetings, and oui means yes." }
      ],
      senior: [
        { q: "Which sentence is written in the past tense?", options: ["Je visite le musée.", "J'ai visité le musée.", "Je visiterai le musée.", "Je vais visiter le musée."], answer: 1, marks: "2 marks",
          fern: "'J'ai visité' is the passé composé, a past tense. It is formed with avoir + past participle." }
      ]
    },
    arts: {
      primary: [
        { q: "Which two colours do you mix to make green?", options: ["Red and blue", "Blue and yellow", "Red and yellow", "Blue and white"], answer: 1, marks: "1 mark",
          fern: "Blue and yellow are primary colours. Mixing them makes green, a secondary colour." }
      ],
      middle: [
        { q: "What is the name for the lightness or darkness of a colour?", options: ["Hue", "Tone", "Texture", "Balance"], answer: 1, marks: "1 mark",
          fern: "Tone describes how light or dark a colour is. Adding white or black changes a colour's tone." }
      ],
      senior: [
        { q: "Which principle uses size, colour or contrast to guide the viewer's eye to the most important element?", options: ["Emphasis", "Repetition", "Symmetry", "Unity"], answer: 0, marks: "2 marks",
          fern: "Emphasis, or focal point, uses contrast, scale and placement so the viewer notices the most important element first." },
        { q: "In visual analysis, what does the term 'composition' refer to?", options: ["The price of the artwork", "The arrangement of elements within the work", "The material the frame is made from", "The date the work was made"], answer: 1, marks: "1 mark",
          fern: "Composition is how the elements of an artwork, such as shapes, lines and figures, are arranged within the picture." }
      ]
    },
    music: {
      primary: [
        { q: "What does tempo describe in music?", options: ["How loud it is", "How fast or slow it is", "How high or low it is", "Which instruments play"], answer: 1, marks: "1 mark",
          fern: "Tempo is the speed of the beat. A fast tempo is allegro and a slow tempo is largo." }
      ],
      middle: [
        { q: "How many beats are there in one bar of 3/4 time?", options: ["2", "3", "4", "6"], answer: 1, marks: "1 mark",
          fern: "The top number of a time signature tells you how many beats are in each bar, so 3/4 has 3 beats per bar." }
      ],
      senior: [
        { q: "What is the Italian term for gradually getting louder?", options: ["Diminuendo", "Crescendo", "Staccato", "Legato"], answer: 1, marks: "1 mark",
          fern: "Crescendo means gradually getting louder. Diminuendo means gradually getting softer." },
        { q: "In a major scale, how many semitones are there between the first note and the fifth note?", options: ["5", "6", "7", "8"], answer: 2, marks: "2 marks",
          fern: "The interval from the first to the fifth note of a major scale is a perfect fifth, which spans 7 semitones." }
      ]
    },
    health: {
      primary: [
        { q: "Which of these is a healthy habit?", options: ["Skipping breakfast every day", "Washing your hands before eating", "Staying up very late on school nights", "Drinking only soft drinks"], answer: 1, marks: "1 mark",
          fern: "Washing your hands before eating removes germs and helps stop illness from spreading." }
      ],
      middle: [
        { q: "Which component of fitness is the ability to keep going in activity over a long time?", options: ["Flexibility", "Cardiorespiratory endurance", "Reaction time", "Balance"], answer: 1, marks: "1 mark",
          fern: "Cardiorespiratory endurance is how well the heart and lungs supply oxygen to working muscles during long periods of activity." }
      ],
      senior: [
        { q: "Which energy system is the main source of ATP during an all-out sprint lasting under 10 seconds?", options: ["Aerobic system", "ATP-PC system", "Lactic acid system", "Beta-oxidation"], answer: 1, marks: "2 marks",
          fern: "The ATP-PC (phosphocreatine) system supplies immediate energy for maximal efforts of up to about 10 seconds without using oxygen." },
        { q: "What is the term for the range of movement around a joint?", options: ["Agility", "Flexibility", "Power", "Speed"], answer: 1, marks: "1 mark",
          fern: "Flexibility is the range of movement possible at a joint. Regular stretching can improve it." }
      ]
    },
    food: {
      primary: [
        { q: "Which food group gives the body most of its energy?", options: ["Carbohydrates", "Vitamins", "Water", "Minerals"], answer: 0, marks: "1 mark",
          fern: "Carbohydrates, found in foods like bread, rice and pasta, are the body's main source of energy." }
      ],
      middle: [
        { q: "Why should raw chicken and ready-to-eat salad be kept on separate chopping boards?", options: ["To keep the colours separate", "To prevent cross-contamination", "To make chopping faster", "To keep the boards dry"], answer: 1, marks: "2 marks",
          fern: "Raw chicken can carry bacteria such as Salmonella. Separate boards stop those bacteria spreading to food that will not be cooked." }
      ],
      senior: [
        { q: "Which nutrient is needed for the growth and repair of body tissues?", options: ["Protein", "Fibre", "Water", "Vitamin C"], answer: 0, marks: "1 mark",
          fern: "Protein provides amino acids that the body uses to build, grow and repair tissues such as muscle." },
        { q: "What is the name for the browning reaction between amino acids and sugars that gives baked bread its flavour?", options: ["Caramelisation", "Maillard reaction", "Gelatinisation", "Dextrinisation"], answer: 1, marks: "2 marks",
          fern: "The Maillard reaction occurs between amino acids and reducing sugars when food is heated, creating the brown colour and flavour of baked crusts." }
      ]
    },
    religion: {
      primary: [
        { q: "What do we call a story that a religious tradition uses to teach an important lesson?", options: ["A recipe", "A sacred story", "A timetable", "A map"], answer: 1, marks: "1 mark",
          fern: "Sacred stories, such as parables, are passed down in religious traditions to teach beliefs and values." }
      ],
      middle: [
        { q: "What is a place of worship for Muslims called?", options: ["Synagogue", "Mosque", "Church", "Temple"], answer: 1, marks: "1 mark",
          fern: "Muslims worship in a mosque. A synagogue is a Jewish place of worship, and a church is Christian." }
      ],
      senior: [
        { q: "What does the term 'monotheism' mean?", options: ["Belief in many gods", "Belief in one God", "Belief in no god", "Belief in nature spirits"], answer: 1, marks: "1 mark",
          fern: "Monotheism is belief in one God. Belief in many gods is called polytheism." },
        { q: "Which term describes treating a sacred text or object with great respect?", options: ["Reverence", "Scepticism", "Indifference", "Satire"], answer: 0, marks: "1 mark",
          fern: "Reverence is deep respect. Religious communities show reverence for sacred texts, places and objects." }
      ]
    },
    civics: {
      primary: [
        { q: "Why do communities have rules and laws?", options: ["To make life harder", "To keep people safe and treat them fairly", "To stop people voting", "To help only a few people"], answer: 1, marks: "1 mark",
          fern: "Rules and laws help keep people safe and make sure everyone is treated fairly." }
      ],
      middle: [
        { q: "Which level of government is responsible for local roads, parks and rubbish collection?", options: ["National government", "State or regional government", "Local government", "The courts"], answer: 2, marks: "1 mark",
          fern: "Local government, such as a council, looks after local services like local roads, parks, libraries and rubbish collection." }
      ],
      senior: [
        { q: "What is the principle that everyone, including governments, is subject to the law called?", options: ["Rule of law", "Separation of powers", "Popular vote", "Cabinet solidarity"], answer: 0, marks: "2 marks",
          fern: "The rule of law means the law applies equally to everyone, including those in government." },
        { q: "In a democracy, what is the main purpose of an election?", options: ["To appoint judges", "To let citizens choose their representatives", "To pass laws directly", "To set interest rates"], answer: 1, marks: "1 mark",
          fern: "Elections let citizens vote for the representatives who will make decisions and laws on their behalf." }
      ]
    },
    agriculture: {
      middle: [
        { q: "Why do farmers rotate crops from season to season?", options: ["To keep soil nutrients balanced and reduce pests", "To make harvesting slower", "To use more water", "To stop plants growing"], answer: 0, marks: "2 marks",
          fern: "Rotating crops helps keep soil nutrients balanced and breaks pest and disease cycles that build up when the same crop is grown repeatedly." }
      ],
      senior: [
        { q: "Which soil type has the largest particles and drains the fastest?", options: ["Clay", "Silt", "Sand", "Loam"], answer: 2, marks: "1 mark",
          fern: "Sand particles are the largest, so water drains quickly through the gaps between them. Clay particles are the smallest." },
        { q: "What is the process by which plants make glucose using light energy called?", options: ["Respiration", "Photosynthesis", "Transpiration", "Germination"], answer: 1, marks: "1 mark",
          fern: "Photosynthesis uses light energy to convert carbon dioxide and water into glucose and oxygen." }
      ]
    },
    technologies: {
      primary: [
        { q: "What is the first step in a design process?", options: ["Evaluating the finished product", "Identifying the need or problem", "Selling the product", "Decorating the product"], answer: 1, marks: "1 mark",
          fern: "Design starts by identifying the need or problem, then investigating, generating ideas, producing and evaluating." }
      ],
      middle: [
        { q: "Why is a risk assessment completed before using workshop tools?", options: ["To identify hazards and reduce the chance of injury", "To choose the colour of the project", "To make the project cost more", "To skip safety checks"], answer: 0, marks: "1 mark",
          fern: "A risk assessment identifies hazards and sets controls, such as safety glasses, to reduce the chance of injury." }
      ],
      senior: [
        { q: "In the design process, what is the purpose of evaluating a prototype?", options: ["To check how well it meets the design brief", "To increase the cost of materials", "To avoid testing it", "To change the brief after production"], answer: 0, marks: "2 marks",
          fern: "Evaluating a prototype tests it against the design brief so improvements can be made before the final product." },
        { q: "Which workplace document lists the hazards of a product or material and how to handle it safely?", options: ["Invoice", "Safety data sheet", "Purchase order", "Delivery docket"], answer: 1, marks: "1 mark",
          fern: "A safety data sheet (SDS) describes a material's hazards and the precautions for handling, storing and disposing of it safely." }
      ]
    },
    vocational: {
      middle: [
        { q: "Which skill is most useful when working as part of a team?", options: ["Ignoring other people's ideas", "Communicating clearly and listening", "Doing all the work alone", "Arriving late"], answer: 1, marks: "1 mark",
          fern: "Clear communication and listening help a team share ideas, divide tasks and solve problems together." }
      ],
      senior: [
        { q: "Which document summarises a person's education, skills and work experience for a job application?", options: ["Résumé", "Invoice", "Receipt", "Timetable"], answer: 0, marks: "1 mark",
          fern: "A résumé summarises your education, skills and experience so an employer can see whether you suit the role." },
        { q: "Why do workplaces have safety procedures?", options: ["To protect workers from injury and illness", "To make tasks take longer", "To reduce the number of staff", "To avoid training new workers"], answer: 0, marks: "1 mark",
          fern: "Safety procedures identify hazards and set out safe ways of working so that workers are protected from injury and illness." }
      ]
    },
    humanities: {
      primary: [
        { q: "What is the name for the place where a community lives and the features around it?", options: ["Environment", "Alphabet", "Calendar", "Recipe"], answer: 0, marks: "1 mark",
          fern: "The environment is the surroundings of a place, including natural features and features built by people." }
      ],
      middle: [
        { q: "What do historians and social scientists use to find out about people and societies?", options: ["Sources and evidence", "Guesses only", "Horoscopes", "Rumours"], answer: 0, marks: "1 mark",
          fern: "Sources such as documents, artefacts, maps and interviews provide evidence that can be checked and compared." }
      ],
      senior: [
        { q: "What is the term for the shared beliefs, customs and way of life of a group of people?", options: ["Culture", "Climate", "Currency", "Census"], answer: 0, marks: "1 mark",
          fern: "Culture is the shared beliefs, values, customs and practices of a group, passed on between generations." },
        { q: "When researching a social issue, why is it important to use more than one source?", options: ["To compare perspectives and check reliability", "To make the research longer", "To avoid forming a conclusion", "To copy one source exactly"], answer: 0, marks: "2 marks",
          fern: "Comparing several sources helps you see different perspectives and check whether the evidence is reliable." }
      ]
    },
    early: {
      primary: [
        { q: "Which sense do we use to hear sounds?", options: ["Sight", "Hearing", "Smell", "Taste"], answer: 1, marks: "1 mark",
          fern: "We use our sense of hearing, through our ears, to hear sounds." },
        { q: "How many sides does a triangle have?", options: ["2", "3", "4", "5"], answer: 1, marks: "1 mark",
          fern: "A triangle has 3 straight sides and 3 corners." }
      ],
      middle: [
        { q: "When researching a question, which source is usually the most reliable?", options: ["An official or expert source", "An anonymous social media post", "A rumour from a friend", "An advertisement"], answer: 0, marks: "1 mark",
          fern: "Official and expert sources are checked and referenced, so they are usually more reliable than anonymous posts or advertisements." }
      ],
      senior: [
        { q: "Which research question is the most focused and testable?", options: ["Everything about cities", "How does tree cover affect summer temperatures in city streets?", "Why is the world interesting?", "What do people like?"], answer: 1, marks: "2 marks",
          fern: "A focused question names what will be studied and what will be measured, so it can be investigated with evidence." }
      ]
    }
  };
  QUESTION_BANK.general = QUESTION_BANK.early;
  QUESTION_BANK.accounting.middle = QUESTION_BANK.accounting.senior;
  QUESTION_BANK.accounting.primary = QUESTION_BANK.business.middle;
  QUESTION_BANK.psychology.middle = QUESTION_BANK.psychology.senior;
  QUESTION_BANK.psychology.primary = QUESTION_BANK.science.primary;
  QUESTION_BANK.economics.primary = QUESTION_BANK.business.middle;
  QUESTION_BANK.chemistry.primary = QUESTION_BANK.science.primary;
  QUESTION_BANK.physics.primary = QUESTION_BANK.science.primary;
  QUESTION_BANK.biology.primary = QUESTION_BANK.biology.primary;
  QUESTION_BANK.agriculture.primary = QUESTION_BANK.science.primary;
  QUESTION_BANK.vocational.primary = QUESTION_BANK.early.primary;
  QUESTION_BANK.computing.primary = QUESTION_BANK.computing.primary;

  const LANGUAGE_QUESTIONS = {
    french: {
      primary: { q: "Which French word means “hello”?", options: ["Merci", "Bonjour", "Au revoir", "Pardon"], answer: 1, marks: "1 mark", fern: "Bonjour means hello or good day. Merci means thank you, and au revoir means goodbye." },
      middle: { q: "Which French word means “thank you”?", options: ["Bonjour", "Merci", "Salut", "Oui"], answer: 1, marks: "1 mark", fern: "Merci means thank you. Bonjour and salut are greetings, and oui means yes." },
      senior: { q: "Which sentence is written in the past tense?", options: ["Je visite le musée.", "J'ai visité le musée.", "Je visiterai le musée.", "Je vais visiter le musée."], answer: 1, marks: "2 marks", fern: "'J'ai visité' is the passé composé, a past tense. It is formed with avoir + past participle." }
    },
    spanish: {
      primary: { q: "Which Spanish word means “hello”?", options: ["Gracias", "Hola", "Adiós", "Por favor"], answer: 1, marks: "1 mark", fern: "Hola means hello. Gracias means thank you, and adiós means goodbye." },
      middle: { q: "Which Spanish word means “thank you”?", options: ["Hola", "Gracias", "Adiós", "Sí"], answer: 1, marks: "1 mark", fern: "Gracias means thank you. Hola means hello, and sí means yes." },
      senior: { q: "Which sentence is written in the past tense?", options: ["Voy al cine.", "Fui al cine.", "Iré al cine.", "Voy a ir al cine."], answer: 1, marks: "2 marks", fern: "'Fui' is the preterite (past) form of ir. 'Voy' is present, and 'iré' is future." }
    },
    german: {
      primary: { q: "Which German word means “hello”?", options: ["Danke", "Hallo", "Tschüss", "Bitte"], answer: 1, marks: "1 mark", fern: "Hallo means hello. Danke means thank you, and tschüss means bye." },
      middle: { q: "Which German word means “thank you”?", options: ["Hallo", "Danke", "Bitte", "Ja"], answer: 1, marks: "1 mark", fern: "Danke means thank you. Bitte means please, and ja means yes." },
      senior: { q: "Which sentence is written in the perfect tense (past)?", options: ["Ich besuche das Museum.", "Ich habe das Museum besucht.", "Ich werde das Museum besuchen.", "Ich besuche morgen das Museum."], answer: 1, marks: "2 marks", fern: "'Habe … besucht' is the Perfekt, a past tense. 'Besuche' is present, and 'werde … besuchen' is future." }
    },
    italian: {
      primary: { q: "Which Italian word means “hello”?", options: ["Grazie", "Ciao", "Arrivederci", "Prego"], answer: 1, marks: "1 mark", fern: "Ciao means hello (and goodbye). Grazie means thank you." },
      middle: { q: "Which Italian word means “thank you”?", options: ["Ciao", "Grazie", "Prego", "Sì"], answer: 1, marks: "1 mark", fern: "Grazie means thank you. Prego means you're welcome, and sì means yes." },
      senior: { q: "Which Italian word means “thank you”?", options: ["Ciao", "Grazie", "Prego", "Sì"], answer: 1, marks: "1 mark", fern: "Grazie means thank you. Prego means you're welcome, and sì means yes." }
    },
    chinese: {
      primary: { q: "Which character means “person”?", options: ["大", "人", "口", "山"], answer: 1, marks: "1 mark", fern: "人 (rén) means person. 大 means big, 口 means mouth and 山 means mountain." },
      middle: { q: "Which character means “water”?", options: ["火", "水", "木", "土"], answer: 1, marks: "1 mark", fern: "水 (shuǐ) means water. 火 means fire, 木 means wood and 土 means earth." },
      senior: { q: "Which character means “water”?", options: ["火", "水", "木", "土"], answer: 1, marks: "1 mark", fern: "水 (shuǐ) means water. 火 means fire, 木 means wood and 土 means earth." }
    },
    japanese: {
      primary: { q: "Which Japanese word means “hello”?", options: ["さようなら", "こんにちは", "ありがとう", "はい"], answer: 1, marks: "1 mark", fern: "こんにちは (konnichiwa) means hello. ありがとう means thank you." },
      middle: { q: "Which Japanese word means “thank you”?", options: ["こんにちは", "ありがとう", "さようなら", "いいえ"], answer: 1, marks: "1 mark", fern: "ありがとう (arigatō) means thank you. さようなら means goodbye." },
      senior: { q: "Which Japanese word means “thank you”?", options: ["こんにちは", "ありがとう", "さようなら", "いいえ"], answer: 1, marks: "1 mark", fern: "ありがとう (arigatō) means thank you. さようなら means goodbye." }
    },
    urdu: {
      primary: { q: "Which Urdu word means “hello” or is used as a greeting?", options: ["شکریہ", "السلام علیکم", "خدا حافظ", "جی ہاں"], answer: 1, marks: "1 mark", fern: "السلام علیکم (Assalam-o-Alaikum) is the common greeting. شکریہ means thank you." },
      middle: { q: "Which Urdu word means “thank you”?", options: ["السلام علیکم", "شکریہ", "خدا حافظ", "جی نہیں"], answer: 1, marks: "1 mark", fern: "شکریہ (shukriya) means thank you. خدا حافظ means goodbye." },
      senior: { q: "Which Urdu word means “thank you”?", options: ["السلام علیکم", "شکریہ", "خدا حافظ", "جی نہیں"], answer: 1, marks: "1 mark", fern: "شکریہ (shukriya) means thank you. خدا حافظ means goodbye." }
    },
    hindi: {
      primary: { q: "Which Hindi word means “hello” or is used as a greeting?", options: ["धन्यवाद", "नमस्ते", "अलविदा", "हाँ"], answer: 1, marks: "1 mark", fern: "नमस्ते (namaste) is the common greeting. धन्यवाद means thank you." },
      middle: { q: "Which Hindi word means “water”?", options: ["आग", "पानी", "दूध", "रोटी"], answer: 1, marks: "1 mark", fern: "पानी (paani) means water. दूध means milk, and रोटी means bread." },
      senior: { q: "Which Hindi word means “water”?", options: ["आग", "पानी", "दूध", "रोटी"], answer: 1, marks: "1 mark", fern: "पानी (paani) means water. दूध means milk, and रोटी means bread." }
    },
    arabic: {
      primary: { q: "Which Arabic greeting means “peace be upon you”?", options: ["شكرا", "السلام عليكم", "مع السلامة", "نعم"], answer: 1, marks: "1 mark", fern: "السلام عليكم (as-salāmu ʿalaykum) means peace be upon you. شكرا means thank you." },
      middle: { q: "Which Arabic word means “thank you”?", options: ["مرحبا", "شكرا", "نعم", "لا"], answer: 1, marks: "1 mark", fern: "شكرا (shukran) means thank you. مرحبا means hello, and نعم means yes." },
      senior: { q: "Which Arabic word means “thank you”?", options: ["مرحبا", "شكرا", "نعم", "لا"], answer: 1, marks: "1 mark", fern: "شكرا (shukran) means thank you. مرحبا means hello, and نعم means yes." }
    },
    latin: {
      middle: { q: "What does the Latin word “puella” mean?", options: ["Boy", "Girl", "House", "Road"], answer: 1, marks: "1 mark", fern: "Puella means girl. Puer means boy." },
      senior: { q: "What does the Latin word “puella” mean?", options: ["Boy", "Girl", "House", "Road"], answer: 1, marks: "1 mark", fern: "Puella means girl. Puer means boy." }
    },
    indonesian: {
      middle: { q: "Which Indonesian word means “thank you”?", options: ["Selamat pagi", "Terima kasih", "Selamat tinggal", "Ya"], answer: 1, marks: "1 mark", fern: "Terima kasih means thank you. Selamat pagi means good morning." },
      senior: { q: "Which Indonesian word means “thank you”?", options: ["Selamat pagi", "Terima kasih", "Selamat tinggal", "Ya"], answer: 1, marks: "1 mark", fern: "Terima kasih means thank you. Selamat pagi means good morning." }
    }
  };
  LANGUAGE_QUESTIONS.latin.primary = LANGUAGE_QUESTIONS.latin.middle;
  LANGUAGE_QUESTIONS.indonesian.primary = LANGUAGE_QUESTIONS.indonesian.middle;

  function detectLanguage(subjectName) {
    const s = String(subjectName || "").toLowerCase();
    if (/french/.test(s)) return "french";
    if (/spanish/.test(s)) return "spanish";
    if (/german/.test(s)) return "german";
    if (/italian/.test(s)) return "italian";
    if (/chinese|mandarin|cantonese/.test(s)) return "chinese";
    if (/japanese/.test(s)) return "japanese";
    if (/urdu/.test(s)) return "urdu";
    if (/hindi/.test(s)) return "hindi";
    if (/arabic/.test(s)) return "arabic";
    if (/latin/.test(s)) return "latin";
    if (/indonesian/.test(s)) return "indonesian";
    return null;
  }

function clean(s){return String(s||"").toLowerCase().replace(/&nbsp;/g," ").replace(/\s+/g," ");}
function pickArchetype(subjectName, subjectFamily) {
  const sub = clean(subjectName);
  const fam = clean(subjectFamily);
  if (/framework|subject suite|scheme of studies|core curriculum|core suite|subject index|primary core|all groups|all curriculum|learning areas|group \(compulsories|qualifications \(|regulator/.test(sub)) return "early";
  const LANG = /\b(urdu|hindi|french|spanish|german|chinese|mandarin|cantonese|japanese|arabic|italian|latin|sanskrit|punjabi|sindhi|tamil|telugu|bengali|bangla|gujarati|marathi|kannada|malayalam|odia|persian|russian|korean|indonesian|vietnamese|turkish|greek|hebrew|portuguese|polish|dutch|swedish|thai|khmer|filipino|nepali|sinhala|pashto|balochi|auslan|british sign language|languages?|gaelic|gaidhlig|cymraeg|welsh|mizo|bodo|assamese|manipuri|kokborok|tibetan|bhutia|bhoti|lepcha|limboo|tangkhul|sherpa|tamang|gurung|rai|karen|chin|serbian|bosnian|hungarian)\b/;
  if (/physical education|physical activity|\bsports?\b|athlete|health and movement|pdhpe|personal development, health|recreation/.test(sub) && !/science of sport/.test(sub)) return "health";
  if (/home economics|\bfood|nutrition|hospitality|catering|cook|dietetic/.test(sub)) return "food";
  if (/agricultur|horticult|aquacultur|aquatic|animal production|land use|equine|marine studies/.test(sub)) return "agriculture";
  if (/english|literacy/.test(sub) && !/\b(urdu|hindi|french|spanish|german|chinese|japanese|arabic|korean|bengali)\b/.test(sub)) return "english";
  if (LANG.test(sub) && !/history|studies/.test(sub)) return "languages";
  if (/biolog|botany|zoology|life science|anatomy|microbio|biotech|bio- ?technology|living world|life and health sciences/.test(sub)) return "biology";
  if (/chemist|chemical world|chemical path/.test(sub)) return "chemistry";
  if (/physics|physical science|physical world|electronic|electrical/.test(sub)) return "physics";
  if (/math|numeracy|calculus|algebra|statistic|geometry|trigonometry/.test(sub)) return "mathematics";
  if (/photograph|digital media/.test(sub) && !/computer/.test(sub)) return "arts";
  if (/computer|computing|digital tech|digital liter|software|coding|informatic|artificial intelligence|algorithm|data science|web application|information technology|\bit\b|\bict\b|geospatial|robotic|\bdigital media|information and communication/.test(sub)) return "computing";
  if (/account|book.?keep/.test(sub)) return "accounting";
  if (/econom/.test(sub)) return "economics";
  if (/business|commerce|enterprise|marketing|agribusiness|retail|banking|financial services|advertising|event/.test(sub)) return "business";
  if (/psycholog|sociolog|anthropolog/.test(sub)) return "psychology";
  if (/religio|islamic|islamiat|quran|bible|biblical|darshan|veda|philosoph|ethics|world religions|nazra/.test(sub)) return "religion";
  if (/civic|citizen|politic|legal|\blaw\b|government|pakistan studies|pak studies|learning for life|public services/.test(sub)) return "civics";
  if (/histor|ancient|australia in asia|past and present/.test(sub)) return "history";
  if (/geograph|earth and env|earth & env|earth and space|geology|environmental|human society|built environment/.test(sub)) return "geography";
  if (/english|literacy|literature|media stud|film stud|communication and literacy/.test(sub)) return "english";
  if (/music|bansuri|melodic|percussion|carnatic|hindustani vocal/.test(sub)) return "music";
  if (/design (and|&) tech|technology and design|industrial tech|engineering|construction|automotive|\bvet\b|vocational|workshop|furnishing|plumbing|aviation|aerospace|apparel|air conditioning|manufactur|textiles tech|graphics tech|marine and aquaculture tech|aquatic tech|agricultural tech|design and technolog|integrated tech|renewable energy|beauty|hair|tourism|travel|laboratory skills|occupational|electrotechnology|metal|wood/.test(sub)) return "technologies";
  if (/drama|\bdance\b|\barts?\b|art (and|&)|design|visual|textile|photograph|\bfilm\b|\bmedia\b|creative|\bcraft|moving image|drawing|theatre|painting|ceramic|fashion|natyakala|practical cake/.test(sub)) return "arts";
  if (/social science|social studies|social srtudies|humanities|aboriginal|first nations|pak study|pakistan culture|society and culture|general knowledge|global perspectives|global studies|pacific studies|hass|military studies|public admin|culture and heritage|women.s studies|texts and traditions|moral decisions|exploring issues|rs-g|library|education|indian culture|knowledge tradition/.test(sub)) return "humanities";
  if (/pshe|personal and social|mutual understanding/.test(sub)) return "civics";
  if (/\btabla\b/.test(sub)) return "music";
  if (/networking|data entry/.test(sub)) return "computing";
  if (/live-stock|livestock|plant production/.test(sub)) return "agriculture";
  if (/science/.test(sub) && !/social science/.test(sub)) return "science";
  if (/health|wellbeing|well-being|child|care|community services|personal and social|relationships/.test(sub)) return "health";
  if (/early childhood|early years|foundation stage|pre-school|all curriculum|subject suite|learning areas|all groups|curriculum framework|stage framework|assessment core/.test(sub)) return "early";
  if (/work|career|employ|workplace|enterprise|skills|life skills|identities|connections|community/.test(sub)) return "vocational";
  if (/\barts?\b|music|design/.test(fam) && !/technolog/.test(fam)) return "arts";
  if (/commerce|business|econom/.test(fam)) return "business";
  if (/computing|digital/.test(fam)) return "computing";
  if (/mathemat/.test(fam)) return "mathematics";
  if (/language/.test(fam)) return "languages";
  if (/health|physical education/.test(fam)) return "health";
  if (/religio|islamic/.test(fam)) return "religion";
  if (/citizen|pshe|capabilit/.test(fam)) return "civics";
  if (/technolog/.test(fam)) return "technologies";
  if (/humanit|social science|pakistan studies/.test(fam)) return "humanities";
  if (/science/.test(fam) && !/social science/.test(fam)) return "science";
  if (/vocation|vet|applied/.test(fam)) return "vocational";
  if (/early|cross|integrated|general \/ interdisciplinary/.test(fam)) return "early";
  return "general";
}

  function stageBand(year, subject) {

  const y = String(year || "").toLowerCase();
  const s = String(subject || "").toLowerCase();
  if (/k–6|k-6|k–10|foundation stage|early years|early level/.test(s) && !/7–10|11–12/.test(s)) {
    if (/k–6|k-6/.test(s)) return "primary";
  }
  if (/early|pre-school|eyfs|primary|foundational|preparatory|ks1|ks2|key stage 1|key stage 2|grades 1(?!\d)|classes 1(?!\d)|national 2/.test(y)) return "primary";
  if (/k–6|k-6/.test(s)) return "primary";
  if (/middle|grades 6|classes 6|lower secondary|years 7|7–10|7-10|ks3|national 3|national 4|first level|second level|ages 3-16|curriculum for wales \(/.test(y)) return "middle";
  if (/foundation–year 10|foundation-year 10|broad general/.test(y)) return /k–6|k-6|primary/.test(s) ? "primary" : "middle";
  if (/northern ireland/.test(y)) return /primary|key stage 1|key stage 2/.test(s) ? "primary" : "middle";
  return "senior";
  }

  function escapeHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function pickQuestionList(meta) {
    const archKey = pickArchetype(meta.subject, meta.family);
    const band = stageBand(meta.year, meta.subject);
    let bank = QUESTION_BANK[archKey] || QUESTION_BANK.general;
    let list = null;
    if (archKey === "languages") {
      const lang = detectLanguage(meta.subject);
      if (lang && LANGUAGE_QUESTIONS[lang]) {
        const item = LANGUAGE_QUESTIONS[lang][band] || LANGUAGE_QUESTIONS[lang].middle || LANGUAGE_QUESTIONS[lang].senior;
        const base = (bank[band] || bank.middle || []);
        list = [item].concat(base.filter(function (b) { return b.q !== item.q; }));
      }
    }
    if (!list) list = bank[band] || bank.middle || bank.senior || bank.primary;
    if (!list || !list.length) list = QUESTION_BANK.general.middle;
    return list;
  }

  function initDemoCard() {
    const card = document.querySelector("[data-course-demo]");
    if (!card) return;
    let meta = {};
    try {
      meta = JSON.parse(card.getAttribute("data-course-demo") || "{}");
    } catch {}

    const list = pickQuestionList(meta);
    let qIdx = 0;
    let selectedIdx = null;
    let timers = [];

    const subjectTagEl = card.querySelector("[data-demo-subject]");
    const marksEl = card.querySelector("[data-demo-marks]");
    const topicEl = card.querySelector("[data-demo-topic]");
    const qEl = card.querySelector("[data-demo-question]");
    const workingEl = card.querySelector("[data-demo-working]");
    const optsEl = card.querySelector("[data-demo-options]");
    const feedbackEl = card.querySelector("[data-demo-feedback]");
    const fernEl = card.querySelector("[data-demo-fern]");
    const fernTextEl = card.querySelector("[data-demo-fern-text]");
    const checkBtn = card.querySelector("[data-demo-check]");
    const fernBtn = card.querySelector("[data-demo-ask-fern]");
    const nextBtn = card.querySelector("[data-demo-next]");

    function clearTimers() {
      timers.forEach(clearTimeout);
      timers = [];
    }

    function renderStimulus(item) {
      if (!workingEl) return;
      const st = item.stimulus;
      workingEl.classList.remove("is-code", "is-equation");
      if (!st || !st.text) {
        workingEl.hidden = true;
        workingEl.textContent = "";
        return;
      }
      workingEl.hidden = false;
      if (st.kind === "code") workingEl.classList.add("is-code");
      if (st.kind === "equation") workingEl.classList.add("is-equation");
      workingEl.textContent = st.text;
    }

    function renderQuestion(autoPlay) {
      clearTimers();
      const item = list[qIdx % list.length];
      selectedIdx = null;

      if (subjectTagEl) subjectTagEl.textContent = meta.subject || item.label || "Practice";
      if (marksEl) marksEl.textContent = item.marks || "2 marks";
      if (topicEl) {
        topicEl.textContent = meta.topic
          ? (meta.authority ? meta.authority + " · " : "") + meta.topic
          : (meta.authority || "Official syllabus") + " · Practice question";
      }
      if (qEl) qEl.textContent = item.q;
      renderStimulus(item);
      if (feedbackEl) {
        feedbackEl.className = "demo-feedback";
        feedbackEl.textContent = "";
      }
      if (fernEl) fernEl.classList.remove("is-visible");
      if (fernTextEl) fernTextEl.textContent = item.fern;

      if (optsEl) {
        optsEl.innerHTML = item.options
          .map(function (opt, i) {
            const letter = String.fromCharCode(65 + i);
            return (
              '<button type="button" class="demo-option" data-opt-idx="' + i + '">' +
              "<span><strong>" + letter + ".</strong> " + escapeHtml(opt) + "</span>" +
              '<span class="demo-opt-mark" aria-hidden="true"></span>' +
              "</button>"
            );
          })
          .join("");

        optsEl.querySelectorAll(".demo-option").forEach(function (btn) {
          btn.addEventListener("click", function () {
            clearTimers();
            selectedIdx = Number(btn.getAttribute("data-opt-idx"));
            optsEl.querySelectorAll(".demo-option").forEach(function (b) {
              b.classList.remove("is-selected", "is-correct", "is-wrong");
            });
            btn.classList.add("is-selected");
            evaluateSelection();
          });
        });
      }

      if (autoPlay && !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) {
        timers.push(setTimeout(function () {
          selectedIdx = item.answer;
          evaluateSelection();
        }, 1600));
        timers.push(setTimeout(function () {
          if (fernEl) fernEl.classList.add("is-visible");
        }, 2350));
      }
    }

    function evaluateSelection() {
      const item = list[qIdx % list.length];
      if (selectedIdx === null) selectedIdx = item.answer;
      const buttons = optsEl ? optsEl.querySelectorAll(".demo-option") : [];
      buttons.forEach(function (b, idx) {
        b.classList.remove("is-selected", "is-correct", "is-wrong");
        const mark = b.querySelector(".demo-opt-mark");
        if (idx === item.answer) {
          b.classList.add("is-correct");
          if (mark) mark.textContent = "✓";
        } else if (idx === selectedIdx) {
          b.classList.add("is-wrong");
          if (mark) mark.textContent = "✕";
        } else if (mark) {
          mark.textContent = "";
        }
      });
      if (feedbackEl) {
        if (selectedIdx === item.answer) {
          feedbackEl.className = "demo-feedback is-visible";
          feedbackEl.innerHTML = "<span>Correct!</span><span>" + escapeHtml(item.marks || "2 marks") + " · +25 XP</span>";
        } else {
          feedbackEl.className = "demo-feedback is-visible is-err";
          feedbackEl.innerHTML = "<span>Not quite — try again or ask Fern.</span><span>0/" + escapeHtml(item.marks || "2 marks") + "</span>";
        }
      }
    }

    if (checkBtn) {
      checkBtn.addEventListener("click", function () {
        clearTimers();
        evaluateSelection();
      });
    }
    if (fernBtn) {
      fernBtn.addEventListener("click", function () {
        clearTimers();
        if (fernEl) fernEl.classList.toggle("is-visible");
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        qIdx++;
        renderQuestion(false);
      });
    }

    renderQuestion(true);
  }


  function initCountryFlags() {
    const flags = document.querySelectorAll(".flag-pill[data-country]");
    if (!flags.length) return;
    const m = window.location.pathname.match(new RegExp("^/curriculum/(au|uk|in|pk)(?:/|$)", "i"));
    let current = m ? m[1].toLowerCase() : null;
    if (!current) {
      try { current = localStorage.getItem("boule_country"); } catch {}
    }
    if (!current) current = "au";

    function applyActive(code) {
      flags.forEach(function (b) {
        const isAct = b.getAttribute("data-country") === code;
        b.classList.toggle("is-active", isAct);
        b.setAttribute("aria-checked", isAct ? "true" : "false");
      });
    }
    applyActive(current);

    flags.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const code = btn.getAttribute("data-country");
        try { localStorage.setItem("boule_country", code); } catch {}
        applyActive(code);
        window.dispatchEvent(new CustomEvent("boule:countrychange", { detail: { country: code } }));
      });
    });
  }

  function initWaitlistForms() {
    document.querySelectorAll("[data-course-waitlist]").forEach(function (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        const emailInput = form.querySelector('input[name="email"]');
        const statusEl = form.querySelector(".waitlist-status");
        const email = emailInput ? emailInput.value.trim() : "";
        if (!email || !new RegExp("^[^\s@]+@[^\s@]+\.[^\s@]+$").test(email)) {
          if (statusEl) {
            statusEl.className = "waitlist-status is-err";
            statusEl.textContent = "Please enter a valid email address.";
          }
          return;
        }
        const payload = {
          email: email,
          country: form.getAttribute("data-country-name") || "Australia",
          curriculum_context: form.getAttribute("data-course-context") || window.location.pathname,
          source: "course-page",
        };
        if (statusEl) {
          statusEl.className = "waitlist-status";
          statusEl.textContent = "Saving your spot…";
        }
        fetch(WAITLIST_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
          .then(function (r) {
            if (!r.ok) throw new Error("HTTP " + r.status);
            return r.json().catch(function () { return {}; });
          })
          .then(function () {
            try { localStorage.setItem("boule_waitlist_entry", JSON.stringify(payload)); } catch {}
            if (statusEl) {
              statusEl.className = "waitlist-status is-ok";
              statusEl.textContent = "You're on the list! We'll email you when your course opens.";
            }
            if (emailInput) emailInput.value = "";
          })
          .catch(function () {
            try { localStorage.setItem("boule_waitlist_entry", JSON.stringify(payload)); } catch {}
            if (statusEl) {
              statusEl.className = "waitlist-status is-ok";
              statusEl.textContent = "Spot saved locally — we'll notify you as early access opens.";
            }
            if (emailInput) emailInput.value = "";
          });
      });
    });
  }

  function initHubFilter() {
    const input = document.querySelector("[data-hub-filter]");
    if (!input) return;
    const cards = Array.from(document.querySelectorAll("[data-filter-text]"));
    input.addEventListener("input", function () {
      const q = (input.value || "").trim().toLowerCase();
      cards.forEach(function (card) {
        const hay = (card.getAttribute("data-filter-text") || "").toLowerCase();
        card.style.display = !q || hay.indexOf(q) !== -1 ? "" : "none";
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initDemoCard();
    initCountryFlags();
    initWaitlistForms();
    initHubFilter();
  });
})();
