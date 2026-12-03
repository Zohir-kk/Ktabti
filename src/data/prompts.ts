import type { StudyBranch, StudyYear } from "@/schemas/evaluation";

export type TextLayoutType =
  | "article"
  | "essay"
  | "speech"
  | "formal_letter"
  | "charter_guide"
  | "informal_letter"
  | "report"
  | "narrative";

export interface LayoutCheatSheetItem {
  type: TextLayoutType;
  label: string;
  structure: string;
  isCoreExamLayout?: boolean;
}

export const LAYOUT_CHEAT_SHEET: LayoutCheatSheetItem[] = [
  {
    type: "article",
    label: "Newspaper / Magazine Article",
    structure:
      "Catchy title/headline + Introduction (hook + thesis) + Body paragraphs (arguments/facts) + Conclusion (summary/call to action).",
    isCoreExamLayout: true,
  },
  {
    type: "essay",
    label: "Composition / Essay",
    structure:
      "Title (optional) + Introduction + 2–3 Body paragraphs (using link words like First, Moreover, However) + Conclusion.",
    isCoreExamLayout: true,
  },
  {
    type: "speech",
    label: "Public Speech",
    structure:
      "Greeting (Ladies and gentlemen, / Dear classmates,) + Introduction (purpose) + Persuasive body (using we/us) + Closing (Thank you for your attention.).",
    isCoreExamLayout: true,
  },
  {
    type: "formal_letter",
    label: "Formal Letter",
    structure:
      "Sender/Recipient details + Dear Sir/Madam, + Purpose + Details + Closing (Yours faithfully / Yours sincerely).",
    isCoreExamLayout: true,
  },
  {
    type: "charter_guide",
    label: "Charter / Guide",
    structure:
      "Title + Short introductory sentence + Bulleted/numbered list using modals (must, mustn't, should, have to).",
    isCoreExamLayout: true,
  },
  {
    type: "informal_letter",
    label: "Informal Email / Advice Letter",
    structure:
      "Greeting (Dear [Name],) + Friendly opening + Main news or advice paragraphs + Warm closing (Best wishes, / Write back soon,).",
  },
  {
    type: "report",
    label: "Survey / Scientific / Company Report",
    structure:
      "Clear Title + Objective/Aim (or Survey Scope) + Findings / Materials & Procedure + Conclusion / Recommendations.",
  },
  {
    type: "narrative",
    label: "Narrative Story / Book & Film Review",
    structure:
      "Title + Setting & Characters (Past Simple & Past Continuous for stories) + Key Events / Plot + Moral or Recommendation.",
  },
];

export const LAYOUT_CHEAT_SHEET_BY_TYPE: Record<
  TextLayoutType,
  LayoutCheatSheetItem
> = Object.fromEntries(
  LAYOUT_CHEAT_SHEET.map((item) => [item.type, item])
) as Record<TextLayoutType, LayoutCheatSheetItem>;

export interface WritingPrompt {
  id: string;
  title: string;
  unit: string;
  genre: string;
  layoutType: TextLayoutType;
  years: StudyYear[];
  branches: StudyBranch[];
  targetWords: string;
  promptText: string;
  guidedNotes?: string[];
  sampleDraft?: string;
}

export const WRITING_PROMPTS: WritingPrompt[] = [
  // ===========================================================================
  // 1ST YEAR SECONDARY SCHOOL (1AS) — At the Crossroads
  // ===========================================================================

  // --- 1AS Unit 1: Getting Through (Intercultural Exchanges & Technology) ---
  {
    id: "1as-getting-through-keypal-email",
    title: "Introducing Yourself to a Pen-pal",
    unit: "Unit 1: Getting Through",
    genre: "Informal Email / Pen-pal Letter",
    layoutType: "informal_letter",
    years: ["1AS"],
    branches: ["SCI_TECH", "LETTRES_PHILO"],
    targetWords: "80–100 words",
    promptText:
      "Write an informal email or pen-pal letter of about 80–100 words introducing yourself, your family, your daily hobbies, and your country Algeria to a new keypal abroad.",
    guidedNotes: [
      "Friendly greeting (e.g., Dear Alex,) and say how you found their email.",
      "Share your name, age, school year (1AS), family, and hobbies.",
      "Describe something special about your Algerian town or traditions, and ask questions back.",
    ],
    sampleDraft: `Dear Sam,

I am very happy to be your new Algerian keypal. My name is Amine, I am fifteen years old, and I study in first year secondary school.

I live with my parents and two sisters in Constantine. In my free time, I enjoy playing football with friends, reading comics, and learning English. My country Algeria has beautiful beaches, the Sahara desert, and delicious traditional dishes like couscous.

What about you and your hobbies? Write back soon!

Best wishes,
Amine`,
  },
  {
    id: "1as-getting-through-formal-application",
    title: "Applying for a Summer Course or Scholarship",
    unit: "Unit 1: Getting Through",
    genre: "Formal Letter (Enquiry / Application)",
    layoutType: "formal_letter",
    years: ["1AS"],
    branches: ["SCI_TECH", "LETTRES_PHILO"],
    targetWords: "80–100 words",
    promptText:
      "Write a formal letter of enquiry or application (80–100 words) to a language school or youth centre applying for a summer English course, scholarship, or student job.",
    guidedNotes: [
      "Include sender/recipient details and formal greeting (Dear Sir/Madam,).",
      "State the purpose of your letter and mention your qualifications/motivation.",
      "Ask politely for course dates/fees and close with Yours faithfully.",
    ],
    sampleDraft: `Dear Sir/Madam,

I am writing to apply for your summer English course in July. I am a first-year secondary school student and I want to improve my speaking and writing skills.

I always get good marks in English at school, however I need more practice talking with native teachers. Could you please send me information about the registration dates, weekly schedule, and course fees?

I look forward to hearing from you soon.

Yours faithfully,
Yasmine Benali`,
  },
  {
    id: "1as-getting-through-process-tech",
    title: "How to Use a Digital Tool Safely",
    unit: "Unit 1: Getting Through",
    genre: "Expository Paragraph / Process Description",
    layoutType: "essay",
    years: ["1AS"],
    branches: ["SCI_TECH", "LETTRES_PHILO"],
    targetWords: "80–100 words",
    promptText:
      "Write an expository paragraph or short process description (80–100 words) explaining how to use a computer, smartphone app, or internet search tool effectively using sequencers.",
    guidedNotes: [
      "Introduce the digital tool or app and why it is useful for students.",
      "Explain the steps clearly using sequencers (First, Next, Then, Finally).",
      "End with one short safety tip (strong password or reliable websites).",
    ],
    sampleDraft: `A search engine is a very useful tool for high school students doing homework. Here is how to use it safely.

First, open your browser and type clear keywords about your school topic. Next, check trusted educational websites instead of clicking random links. Then, read the information carefully and write notes in your own words. Finally, close pages you do not need and never share your personal password online.`,
  },
  {
    id: "1as-communication-smartphones",
    title: "Smartphones & Social Media for Teens",
    unit: "Unit 1: Getting Through",
    genre: "Argumentative Composition / Essay",
    layoutType: "essay",
    years: ["1AS"],
    branches: ["SCI_TECH", "LETTRES_PHILO"],
    targetWords: "80–100 words",
    promptText:
      "Write an argumentative composition of about 80–100 words discussing the advantages and disadvantages of the Internet, smartphones, or social media for teenagers, and give advice on using them wisely.",
    guidedNotes: [
      "Advantages: fast research for lessons, learning languages, staying connected.",
      "Disadvantages: distraction, late-night screen time, lower grades.",
      "Conclusion: balanced daily schedule and smart use.",
    ],
    sampleDraft: `Today, almost every high school student has a smartphone and uses social media. These tools have many advantages because they help us search for lessons, watch educational videos, and talk with friends easily.

However, spending too many hours on phones has bad effects. Students waste study time, sleep late at night, and sometimes fail their exams.

In my opinion, students must organize their time, turn off notifications during homework, and use phones mainly for learning.`,
  },

  // --- 1AS Unit 2: Our Findings Show (Communication & The Press) ---
  {
    id: "1as-findings-survey-report",
    title: "Teenagers' Reading & Media Habits Survey",
    unit: "Unit 2: Our Findings Show",
    genre: "Survey Report",
    layoutType: "report",
    years: ["1AS"],
    branches: ["SCI_TECH", "LETTRES_PHILO"],
    targetWords: "80–100 words",
    promptText:
      "Write a survey report (80–100 words) presenting statistical findings about teenagers' reading habits, TV viewing, or social media use based on a class questionnaire.",
    guidedNotes: [
      "State the aim of the survey and how many students were questioned.",
      "Report key numbers/percentages (e.g., Most students…, Half of them…, Only a few…).",
      "Conclude with a brief interpretation or recommendation.",
    ],
    sampleDraft: `Survey Report: Teenagers' Reading Habits

This survey was conducted among thirty 1AS students to learn about their reading habits.

The findings show that half of the students prefer reading short stories online, while thirty percent still read paper books. Only a few students visit the school library every week. Most pupils said they spend more time watching videos than reading newspapers.

In conclusion, teenagers enjoy reading when topics are interesting, so schools should offer modern books and magazines.`,
  },
  {
    id: "1as-findings-news-report",
    title: "Reporting a School Event or Local Incident",
    unit: "Unit 2: Our Findings Show",
    genre: "Newspaper Article / News Report",
    layoutType: "article",
    years: ["1AS"],
    branches: ["SCI_TECH", "LETTRES_PHILO"],
    targetWords: "80–100 words",
    promptText:
      "Write a short newspaper article or news report (80–100 words) reporting a road accident, a school science day, or an inter-school sports match.",
    guidedNotes: [
      "Write a short catchy headline.",
      "Answer the 5 Ws in the lead and body: Who, What, Where, When, and Why/How.",
      "Include one short witness/participant quote and the final outcome.",
    ],
    sampleDraft: `High School Hosts Successful Science Day

Yesterday morning, students and teachers gathered in the main hall of Ibn Badis High School to celebrate the annual Science Day.

More than forty pupils presented creative experiments in physics, biology, and robotics because they wanted to share their passion for discovery. Parents and local journalists visited the stands and asked questions. "We worked hard for weeks to prepare our solar car," said one student.

At the end of the event, the headmaster awarded prizes to the best teams.`,
  },
  {
    id: "1as-findings-quality-vs-tabloids",
    title: "Quality Newspapers vs. Tabloids",
    unit: "Unit 2: Our Findings Show",
    genre: "Comparative Composition / Essay",
    layoutType: "essay",
    years: ["1AS"],
    branches: ["SCI_TECH", "LETTRES_PHILO"],
    targetWords: "80–100 words",
    promptText:
      "Write a comparative essay (80–100 words) comparing serious/quality newspapers with sensational tabloids in terms of topics, language, and reliability.",
    guidedNotes: [
      "Quality press: verified facts, politics, economy, science, formal style.",
      "Tabloids: celebrity gossip, dramatic headlines, large photos, simpler style.",
      "Use comparison linkers (whereas, while, on the other hand, unlike).",
    ],
    sampleDraft: `Newspapers play an important role in informing the public, but quality newspapers and tabloids are very different.

Quality newspapers focus on serious news such as education, economy, and science, using formal language and checked facts. On the other hand, tabloids prefer celebrity gossip, sports scandals, and big colorful photos to attract quick attention. While serious papers teach readers deeply, tabloids are mostly read for entertainment.

Therefore, readers should choose reliable newspapers when looking for accurate information.`,
  },

  // --- 1AS Unit 3: Back to Nature (Environment, Pollution & Animals) ---
  {
    id: "1as-nature-pollution-article",
    title: "Causes & Solutions for Pollution",
    unit: "Unit 3: Back to Nature",
    genre: "Expository / Cause-and-Effect Article",
    layoutType: "article",
    years: ["1AS"],
    branches: ["SCI_TECH", "LETTRES_PHILO"],
    targetWords: "80–100 words",
    promptText:
      "Write an expository cause-and-effect article (80–100 words) explaining the main causes and consequences of air, water, and land pollution, and suggesting practical solutions.",
    guidedNotes: [
      "Causes: factory smoke, car exhausts, plastic waste, chemical spills.",
      "Effects: respiratory diseases, acid rain, polluted rivers and seas.",
      "Solutions: clean energy, recycling, planting trees, stricter fines.",
    ],
    sampleDraft: `Pollution has become a serious threat to our planet today. It affects the air we breathe, the water we drink, and the land where we grow food.

First, factories and old cars release toxic smoke into the air, which causes breathing diseases. Second, throwing plastic and chemical waste into rivers kills fish and makes water unsafe.

To solve this problem, governments must encourage clean solar energy and punish polluters, while citizens should recycle waste and plant more trees.`,
  },
  {
    id: "1as-nature-climate-speech",
    title: "Fight Global Warming Awareness Speech",
    unit: "Unit 3: Back to Nature",
    genre: "Public Awareness Speech / Campaign Flyer",
    layoutType: "speech",
    years: ["1AS"],
    branches: ["SCI_TECH", "LETTRES_PHILO"],
    targetWords: "80–100 words",
    promptText:
      "Write a public awareness speech (80–100 words) to persuade classmates and citizens to fight global warming and protect our local environment.",
    guidedNotes: [
      "Greet your audience and introduce the urgency of climate change.",
      "Mention daily actions students can take (save water/electricity, plant trees).",
      "Close with a clear call to action using we/us and thank the audience.",
    ],
    sampleDraft: `Dear teachers and classmates,

Today I want to speak to you about global warming and how we can protect our environment. Every year, summers are getting hotter and forests are suffering from fires.

However, we can all help if we change small daily habits. We should turn off unnecessary lights, save water at home, and plant trees around our school. If we work together, we can make our town cleaner and greener.

Thank you for your attention.`,
  },
  {
    id: "1as-nature-endangered-animal",
    title: "Protecting an Endangered Animal Species",
    unit: "Unit 3: Back to Nature",
    genre: "Descriptive / Informative Paragraph",
    layoutType: "essay",
    years: ["1AS"],
    branches: ["SCI_TECH", "LETTRES_PHILO"],
    targetWords: "80–100 words",
    promptText:
      "Write an informative paragraph (80–100 words) profiling an endangered animal species (e.g., the Saharan cheetah, Barbary macaque, or sea turtle) and explaining how to protect its habitat.",
    guidedNotes: [
      "Describe where the animal lives, what it eats, and its key features.",
      "Explain why it is endangered (hunting, deforestation, climate change).",
      "Suggest protection measures (nature reserves, anti-poaching laws).",
    ],
    sampleDraft: `The Barbary macaque is a famous wild monkey that lives in the mountain forests of northern Algeria, such as Chrea and Gouraya. It has thick brown fur and feeds mainly on fruits, leaves, and seeds.

Unfortunately, this animal is now endangered because of forest fires, tree cutting, and illegal capture by tourists or hunters.

To protect the Barbary macaque, authorities must guard national parks, punish illegal hunters, and teach visitors to respect wildlife habitats.`,
  },

  // --- 1AS Unit 4: Eureka! (Innovation & Technology) ---
  {
    id: "1as-eureka-invention-evolution",
    title: "Evolution of a Major Invention",
    unit: "Unit 4: Eureka!",
    genre: "Expository Paragraph (Evolution)",
    layoutType: "essay",
    years: ["1AS"],
    branches: ["SCI_TECH", "LETTRES_PHILO"],
    targetWords: "80–100 words",
    promptText:
      "Write an expository paragraph (80–100 words) tracing the development of an everyday invention (such as the telephone, car, or computer) from the past to the present.",
    guidedNotes: [
      "Name the inventor/early version and when it appeared.",
      "Contrast how it looked or worked in the past (used to…) vs. modern versions.",
      "Explain how it improved human communication or daily life.",
    ],
    sampleDraft: `The telephone is one of the greatest inventions in human history. Alexander Graham Bell invented the first practical telephone in 1876.

In the past, phones used to be large wooden boxes connected by wires, and people could only make short voice calls from home or an office. Today, modern smartphones fit in our pockets and connect wirelessly around the world. We can send messages, take photos, and join video lessons anytime.

Truly, the telephone changed global communication forever.`,
  },
  {
    id: "1as-eureka-scientist-biography",
    title: "Biography of a Famous Scientist or Inventor",
    unit: "Unit 4: Eureka!",
    genre: "Biography",
    layoutType: "narrative",
    years: ["1AS"],
    branches: ["SCI_TECH", "LETTRES_PHILO"],
    targetWords: "80–100 words",
    promptText:
      "Write a short biography (80–100 words) about the life and achievements of a famous scientist or inventor (e.g., Ibn al-Haytham, Thomas Edison, or Alexander Graham Bell).",
    guidedNotes: [
      "Birthplace, early life, and education using Past Simple.",
      "Main discovery or invention and the challenges they overcame.",
      "Lasting impact of their work on modern science.",
    ],
    sampleDraft: `Ibn al-Haytham was a brilliant scientist who was born in Basra in 965. From a young age, he loved reading books about mathematics, astronomy, and physics.

He worked hard on studying how human eyes see light and performed careful experiments in dark rooms. He wrote the famous Book of Optics, which explained reflection and lenses accurately.

Although he faced difficult times during his life, his scientific method inspired many later scholars and helped build modern optics and cameras.`,
  },
  {
    id: "1as-eureka-modern-tech-pros-cons",
    title: "Modern Technology in Daily Life & School",
    unit: "Unit 4: Eureka!",
    genre: "Opinion Article / Essay",
    layoutType: "article",
    years: ["1AS"],
    branches: ["SCI_TECH", "LETTRES_PHILO"],
    targetWords: "80–100 words",
    promptText:
      "Write an opinion article or essay (80–100 words) discussing the pros and cons of modern technology in daily life and education.",
    guidedNotes: [
      "Benefits: faster work, interactive learning, medical advances.",
      "Drawbacks: laziness, lack of physical exercise, over-dependence.",
      "Give your balanced opinion in the conclusion.",
    ],
    sampleDraft: `Modern technology has changed almost every part of our daily life and education.

On one hand, computers and smart boards make lessons clearer and help students find information quickly. Technology also helps doctors save lives with advanced medical machines. On the other hand, relying too much on devices makes some young people lazy and reduces face-to-face family time.

In my opinion, technology is a wonderful servant when we use it carefully, but we must never let screens control our lives.`,
  },

  // --- 1AS Unit 5: Once Upon a Time (Literature & Famous People) — 1AS L only ---
  {
    id: "1as-literature-folk-tale",
    title: "Writing a Short Story or Personal Memory",
    unit: "Unit 5: Once Upon a Time",
    genre: "Narrative Story / Folk Tale",
    layoutType: "narrative",
    years: ["1AS"],
    branches: ["LETTRES_PHILO"],
    targetWords: "80–100 words",
    promptText:
      "Write a short folk tale or memorable personal story (80–100 words) using Past Simple and Past Continuous tenses, and end with a clear moral.",
    guidedNotes: [
      "Set the scene: time, place, and main character(s) (Once upon a time / Last summer…).",
      "Describe the main event or problem using Past Simple + Past Continuous (while/when).",
      "Share the ending and the lesson learned.",
    ],
    sampleDraft: `Last winter, my brother and I were walking home from school when a heavy storm suddenly started. The wind was blowing strongly and we could not see the road clearly.

While we were looking for shelter, we saw an old neighbor carrying heavy bags. Even though we were very cold, we ran to help him carry the groceries to his house.

He smiled warmly and thanked us. That day, I learned that helping others makes even a difficult day feel bright.`,
  },
  {
    id: "1as-literature-historical-biography",
    title: "Profiling a Historical Figure or Writer",
    unit: "Unit 5: Once Upon a Time",
    genre: "Biography",
    layoutType: "narrative",
    years: ["1AS"],
    branches: ["LETTRES_PHILO"],
    targetWords: "80–100 words",
    promptText:
      "Write a short biography (80–100 words) profiling a famous historical figure, Algerian writer (e.g., Mouloud Feraoun, Assia Djebar), or national hero.",
    guidedNotes: [
      "Mention when and where they were born and their background.",
      "Highlight their major literary works or heroic achievements.",
      "Explain why people still remember and admire them today.",
    ],
    sampleDraft: `Mouloud Feraoun was a famous Algerian writer and teacher who was born in Tizi Hibel in Kabylia in 1913. Despite growing up in a poor family, he studied hard and became a dedicated schoolteacher.

During his life, he wrote celebrated novels such as The Poor Man's Son, which described daily Algerian life with honesty and warmth. He also kept a moving diary during the War of Independence.

People still admire him today for his courage, modesty, and timeless contribution to Algerian literature.`,
  },
  {
    id: "1as-literature-book-film-review",
    title: "Book or Film Review",
    unit: "Unit 5: Once Upon a Time",
    genre: "Book / Film Review",
    layoutType: "narrative",
    years: ["1AS"],
    branches: ["LETTRES_PHILO"],
    targetWords: "80–100 words",
    promptText:
      "Write a short book or movie review (80–100 words) summarizing the plot, setting, main characters, and moral, and stating whether you recommend it.",
    guidedNotes: [
      "Introduce the title, author/director, and genre.",
      "Briefly summarize the setting, characters, and plot without spoiling the ending.",
      "Give your opinion and explain who would enjoy it.",
    ],
    sampleDraft: `The Old Man and the Sea is a short classic novel written by Ernest Hemingway.

The story takes place in a small Cuban fishing village and follows Santiago, an elderly fisherman who has gone eighty-four days without catching a fish. Determined not to give up, he sails far out into the sea and hooks a giant marlin, fighting bravely for three days to bring it back.

I strongly recommend this inspiring book to teenagers because it teaches patience, courage, and respect for nature.`,
  },

  // ===========================================================================
  // 2ND YEAR SECONDARY SCHOOL (2AS) — Getting Through
  // ===========================================================================

  // --- 2AS Unit 1: Make Peace (All Streams) ---
  {
    id: "2as-peace-anti-bullying-charter",
    title: "School Anti-Bullying Charter",
    unit: "Unit 1: Make Peace",
    genre: "Charter / List of Rules",
    layoutType: "charter_guide",
    years: ["2AS"],
    branches: ["SCI_TECH", "GESTION", "LETTRES_PHILO", "LANGUES"],
    targetWords: "100–120 words",
    promptText:
      "Draft a school or class anti-bullying charter (100–120 words) outlining students' rights and duties using modal verbs (must, mustn't, should, have to).",
    guidedNotes: [
      "Give the charter a clear title and a short 1–2 sentence introduction.",
      "List students' rights (respect, safety, fair treatment).",
      "List students' duties using must / mustn't / should to stop verbal and cyber bullying.",
    ],
    sampleDraft: `Class Anti-Bullying and Respect Charter

Every student deserves a safe and friendly school environment. To keep peace in our classroom, we all agree to follow these rights and duties:

1. Every student has the right to feel respected, safe, and included in class activities.
2. Students must treat classmates and teachers politely and listen when others speak.
3. Students mustn't mock, insult, or exclude anyone because of their appearance or grades.
4. Students must not share hurtful photos or messages online (cyberbullying).
5. Witnesses should report any bullying incident to a teacher immediately so the problem is solved peacefully.`,
  },
  {
    id: "2as-peace-public-speech",
    title: "Speech for Peace & Human Rights",
    unit: "Unit 1: Make Peace",
    genre: "Public Speech",
    layoutType: "speech",
    years: ["2AS"],
    branches: ["SCI_TECH", "GESTION", "LETTRES_PHILO", "LANGUES"],
    targetWords: "100–120 words",
    promptText:
      "Write a public speech (100–120 words) advocating for world peace, human rights, and peaceful conflict resolution at school or between nations.",
    guidedNotes: [
      "Open with a formal greeting (Ladies and gentlemen, / Dear classmates,) and purpose.",
      "Explain why dialogue, tolerance, and justice prevent wars and hatred.",
      "Call on young people to promote peace and close with Thank you for your attention.",
    ],
    sampleDraft: `Ladies and gentlemen, dear classmates,

Today I want to talk about why peace and human rights matter to every young person around the world.

When nations or classmates choose violence, everyone loses. However, when we practice tolerance, dialogue, and mutual respect, we can solve conflicts without hurting anyone. As students, we must defend fairness, reject hatred, and welcome differences inside our schools. Together, we can build a peaceful future for our country and humanity.

Thank you for your attention.`,
  },
  {
    id: "2as-peace-nobel-biography",
    title: "Nobel Peace Prize Laureate Biography",
    unit: "Unit 1: Make Peace",
    genre: "Biography",
    layoutType: "narrative",
    years: ["2AS"],
    branches: ["SCI_TECH", "GESTION", "LETTRES_PHILO", "LANGUES"],
    targetWords: "100–120 words",
    promptText:
      "Write a biography (100–120 words) highlighting the life, peaceful struggle, and legacy of a Nobel Peace Prize laureate such as Nelson Mandela, Martin Luther King Jr., or Mahatma Gandhi.",
    guidedNotes: [
      "Introduce who they were and the injustice they fought against.",
      "Describe their non-violent methods and key historical achievements.",
      "Explain why they won the Nobel Peace Prize and their message for today.",
    ],
    sampleDraft: `Nelson Mandela was one of the greatest leaders for peace and human equality in modern history. Born in South Africa in 1918, he dedicated his life to fighting the unfair apartheid system.

Even after spending twenty-seven years in prison, Mandela refused hatred and chose forgiveness and peaceful dialogue. In 1993, he won the Nobel Peace Prize for ending apartheid peacefully, and he later became South Africa's first Black president.

His inspiring legacy reminds us that patience and justice are stronger than revenge.`,
  },
  {
    id: "2as-peace-un-organizations",
    title: "Role of UN, UNICEF & UNESCO",
    unit: "Unit 1: Make Peace",
    genre: "Expository Article / Composition",
    layoutType: "article",
    years: ["2AS"],
    branches: ["SCI_TECH", "GESTION", "LETTRES_PHILO", "LANGUES"],
    targetWords: "100–120 words",
    promptText:
      "Write an expository article or composition (100–120 words) explaining the role of international organizations (such as the UN, UNICEF, and UNESCO) in protecting children and maintaining world peace.",
    guidedNotes: [
      "Introduce when and why the United Nations and its agencies were created.",
      "Give examples: UNICEF (children's health & schooling), UNESCO (education & heritage).",
      "Conclude on why international cooperation remains essential.",
    ],
    sampleDraft: `Created in 1945 after World War II, the United Nations plays a vital role in maintaining international peace and protecting human rights.

Through specialized agencies, the UN helps millions of vulnerable people every year. For instance, UNICEF provides vaccines, clean water, and emergency schooling for children in poor or war-torn regions. Meanwhile, UNESCO promotes global education, scientific exchange, and the protection of world cultural heritage.

In conclusion, despite global challenges, international cooperation through these organizations remains essential for a safer world.`,
  },
  {
    id: "2as-peace-agony-aunt-letter",
    title: "Problem-Solution Advice Letter",
    unit: "Unit 1: Make Peace",
    genre: "Problem-Solution Letter (Advice)",
    layoutType: "informal_letter",
    years: ["2AS"],
    branches: ["SCI_TECH", "GESTION", "LETTRES_PHILO", "LANGUES"],
    targetWords: "100–120 words",
    promptText:
      "Write a problem-solution ('Agony Aunt') letter of advice (100–120 words) responding to a peer who is suffering from school bullying, family conflict, or exam stress.",
    guidedNotes: [
      "Show empathy for their situation in the opening paragraph.",
      "Give 3 practical pieces of advice using should, ought to, and why don't you…",
      "Encourage them warmly in your closing.",
    ],
    sampleDraft: `Dear worried friend,

I was very sorry to hear that some classmates have been teasing you at school and making you feel stressed before exams.

First, remember that bullying is never your fault. You shouldn't stay silent or blame yourself. Instead, you ought to talk immediately to a trusted teacher, school counselor, or your parents so they can stop it. Also, why don't you spend break times with supportive friends and organize a calm study schedule?

Stay strong and believe in yourself—things will get much better soon.

Your friend,
Nadia`,
  },

  // --- 2AS Unit 2: Waste Not, Want Not (All Streams) ---
  {
    id: "2as-waste-natural-resources",
    title: "Preserving Natural Resources",
    unit: "Unit 2: Waste Not, Want Not",
    genre: "Expository / Cause-Effect Article",
    layoutType: "article",
    years: ["2AS"],
    branches: ["SCI_TECH", "GESTION", "LETTRES_PHILO", "LANGUES"],
    targetWords: "100–120 words",
    promptText:
      "Write an expository cause-and-effect article (100–120 words) explaining why natural resources (water, forests, fertile soil) are threatened and how sustainable development can protect them.",
    guidedNotes: [
      "Explain causes of resource depletion (overuse, deforestation, water waste).",
      "Show consequences for future generations and food security.",
      "Propose sustainable habits (saving water, reforestation, smart agriculture).",
    ],
    sampleDraft: `Natural resources such as fresh water, fertile soil, and forests are essential for human survival, yet they are disappearing rapidly today.

One major cause is human overuse and waste, along with illegal deforestation and careless farming. As a result, many regions face severe droughts, soil erosion, and food shortages that threaten future generations.

To promote sustainable development, governments must protect forests and modernize irrigation, while citizens should save water daily and avoid wasting food and energy.`,
  },
  {
    id: "2as-waste-renewable-vs-fossil",
    title: "Renewable Energy vs. Fossil Fuels",
    unit: "Unit 2: Waste Not, Want Not",
    genre: "Comparative Essay / Composition",
    layoutType: "essay",
    years: ["2AS"],
    branches: ["SCI_TECH", "GESTION", "LETTRES_PHILO", "LANGUES"],
    targetWords: "100–120 words",
    promptText:
      "Write a comparative essay (100–120 words) comparing renewable energy sources (solar, wind) with non-renewable fossil fuels (oil, coal, gas).",
    guidedNotes: [
      "Fossil fuels: widely used and reliable now, but finite and polluting.",
      "Renewable energies: clean, sustainable (especially solar in Algeria), though costly initially.",
      "Conclude why transitioning to clean energy is vital.",
    ],
    sampleDraft: `The world today depends heavily on energy, and countries must choose between fossil fuels and renewable sources.

Fossil fuels like oil, coal, and natural gas still power most factories and vehicles because they are easy to transport. However, they are non-renewable and release harmful greenhouse gases. In contrast, renewable energies such as solar and wind power are clean and unlimited, especially in sunny countries like Algeria, although building solar stations costs money at first.

In short, investing in renewable energy is the smartest choice for a clean future.`,
  },
  {
    id: "2as-environment-plastic",
    title: "Plastic Pollution & Recycling Proposal",
    unit: "Unit 2: Waste Not, Want Not",
    genre: "Public Speech / Environmental Proposal",
    layoutType: "speech",
    years: ["2AS"],
    branches: ["SCI_TECH", "GESTION", "LETTRES_PHILO", "LANGUES"],
    targetWords: "100–120 words",
    promptText:
      "Write a public speech or environmental proposal (100–120 words) persuading local authorities or classmates to reduce plastic waste and set up recycling programs in Algerian cities.",
    guidedNotes: [
      "Highlight the problem of single-use plastics in streets, beaches, and drains.",
      "Explain environmental and health dangers (blocked drains, toxic smoke, harmed wildlife).",
      "Propose concrete actions: sorting bins, reusable cloth bags, student clean-up days.",
    ],
    sampleDraft: `Plastic pollution has become a big problem in many Algerian cities. People use plastic bags every day and throw them in streets and beaches instead of bins.

This pollution makes cities look dirty, kills sea animals, and blocks drains when it rains heavily. Also, burning plastic creates toxic smoke that harms our lungs.

To fix this situation, municipalities should put more recycling bins everywhere, and students can organize clean-up campaigns and use cloth bags instead of plastic ones.`,
  },
  {
    id: "2as-waste-fighting-poverty",
    title: "Fighting Poverty & Hunger Through Solidarity",
    unit: "Unit 2: Waste Not, Want Not",
    genre: "Opinion Article",
    layoutType: "article",
    years: ["2AS"],
    branches: ["SCI_TECH", "GESTION", "LETTRES_PHILO", "LANGUES"],
    targetWords: "100–120 words",
    promptText:
      "Write an opinion article (100–120 words) explaining how global poverty, hunger, and inequality can be reduced through education, fair distribution of resources, and community solidarity.",
    guidedNotes: [
      "State the contrast between food waste in rich areas and hunger elsewhere.",
      "Argue for education, job creation, and avoiding waste.",
      "Highlight charitable initiatives and mutual aid.",
    ],
    sampleDraft: `Global poverty and hunger remain painful realities in our modern world, even though enough food is produced for everyone.

While millions of tons of food are thrown away every year in wealthy cities, countless families in poor regions lack clean water, medicine, and basic schooling. Fighting this inequality requires more than temporary aid. Societies must invest in free education, fair job opportunities, and honest local charities.

By avoiding waste and supporting solidarity campaigns, we can help every human being live with dignity.`,
  },

  // --- 2AS Unit 3: Budding Scientist (Scientific Streams only) ---
  {
    id: "2as-scientist-experiment-report",
    title: "Scientific Experiment Report",
    unit: "Unit 3: Budding Scientist",
    genre: "Scientific Experiment Report",
    layoutType: "report",
    years: ["2AS"],
    branches: ["SCI_TECH"],
    targetWords: "100–120 words",
    promptText:
      "Write a structured scientific experiment report (100–120 words) detailing the Aim, Materials, Procedure, Observation, and Conclusion of a simple physics, chemistry, or biology experiment.",
    guidedNotes: [
      "Organize clearly with sections: Aim, Materials, Procedure, Observation, Conclusion.",
      "Use imperative verbs or passive voice (e.g., Pour…, Heat…, The water is heated…).",
      "State clearly what the experiment proves.",
    ],
    sampleDraft: `Experiment Report: Testing Whether Warm Air Rises

Aim: To show that warm air is lighter than cold air and rises upward.
Materials: A plastic bottle, a balloon, a bowl of hot water, and a bowl of cold water.

Procedure: First, stretch the balloon over the neck of the empty bottle. Next, place the bottle in the bowl of hot water for two minutes. Finally, move the bottle into the cold water.

Observation: In hot water, the balloon slowly inflates. In cold water, it shrinks again.
Conclusion: Heating air makes it expand and rise into the balloon, whereas cooling makes it contract.`,
  },
  {
    id: "2as-scientist-breakthroughs-essay",
    title: "Impact of AI, Robotics & Modern Science",
    unit: "Unit 3: Budding Scientist",
    genre: "Argumentative Composition / Essay",
    layoutType: "essay",
    years: ["2AS"],
    branches: ["SCI_TECH"],
    targetWords: "100–120 words",
    promptText:
      "Write an argumentative essay (100–120 words) examining the positive and negative impacts of modern scientific breakthroughs such as artificial intelligence, robotics, genetics, or space exploration.",
    guidedNotes: [
      "Benefits: faster medical diagnoses, safer dangerous work, cleaner technologies.",
      "Risks: job automation, privacy concerns, ethical dilemmas.",
      "Conclusion: science must serve humanity with clear ethical rules.",
    ],
    sampleDraft: `Recent breakthroughs in artificial intelligence, robotics, and genetics are transforming modern life faster than ever before.

On the positive side, intelligent machines help doctors detect diseases early, perform dangerous industrial tasks safely, and improve scientific research. On the other hand, rapid automation may replace millions of human jobs, while careless use of AI threatens personal privacy.

Therefore, scientific progress should be encouraged, provided governments establish clear ethical laws so technology always serves humanity safely.`,
  },
  {
    id: "2as-scientist-advice-letter",
    title: "Advice Letter on Studying Science",
    unit: "Unit 3: Budding Scientist",
    genre: "Letter of Advice",
    layoutType: "informal_letter",
    years: ["2AS"],
    branches: ["SCI_TECH"],
    targetWords: "100–120 words",
    promptText:
      "Write a letter of advice (100–120 words) replying to a classmate or younger student who is struggling with mathematics, physics, or science study habits.",
    guidedNotes: [
      "Reassure them that struggling at first is normal.",
      "Suggest active study methods (daily practice, summarizing formulas, lab participation).",
      "Close with encouraging words.",
    ],
    sampleDraft: `Dear Sami,

I heard that you are finding physics and mathematics difficult this term, and I want to assure you that almost every science student feels this way at first.

To improve, you should review your lessons the same day instead of waiting until exams. Also, try summarizing key formulas on small cards and solving two or three exercises every evening. If something stays unclear, don't hesitate to ask your teacher or study with a classmate.

Keep practicing patiently—you will soon see great progress!

Best regards,
Rayan`,
  },

  // --- 2AS Unit 4: No Man is an Island (All Streams) ---
  {
    id: "2as-disasters-safety-guide",
    title: "Earthquake & Flood Safety Guide",
    unit: "Unit 4: No Man is an Island",
    genre: "Safety Guide / Leaflet",
    layoutType: "charter_guide",
    years: ["2AS"],
    branches: ["SCI_TECH", "GESTION", "LETTRES_PHILO", "LANGUES"],
    targetWords: "100–120 words",
    promptText:
      "Write a safety guide or leaflet (100–120 words) listing the essential precautionary measures to take before, during, and after an earthquake, flood, or wildfire.",
    guidedNotes: [
      "Before: prepare an emergency kit (water, flashlight, first-aid) and identify safe spots.",
      "During: stay calm, drop/cover/hold away from windows and elevators.",
      "After: check for injuries, turn off gas/electricity if damaged, listen to authorities.",
    ],
    sampleDraft: `Earthquake Safety Guide for Families

Earthquakes happen without warning, so every household should follow these safety rules:

1. Before a quake, you must prepare an emergency kit with bottled water, a flashlight, batteries, and first-aid supplies.
2. During shaking, you must stay calm, drop under a sturdy table, and stay away from glass windows and elevators.
3. After the quake stops, you should turn off gas and electricity valves if there is damage and leave the building calmly using the stairs.`,
  },
  {
    id: "2as-disasters-news-report",
    title: "Natural Disaster & Relief News Report",
    unit: "Unit 4: No Man is an Island",
    genre: "News Report / Newspaper Article",
    layoutType: "article",
    years: ["2AS"],
    branches: ["SCI_TECH", "GESTION", "LETTRES_PHILO", "LANGUES"],
    targetWords: "100–120 words",
    promptText:
      "Write a news report or newspaper article (100–120 words) reporting a natural disaster (flood, earthquake, or forest fire) and the humanitarian relief efforts that followed.",
    guidedNotes: [
      "Headline + Who, What, Where, When in the opening.",
      "Describe the damage and how rescue teams, civil protection, and volunteers responded.",
      "End with current recovery efforts or a brief quote.",
    ],
    sampleDraft: `Community Unites After Heavy Floods in Eastern Town

Heavy rains caused sudden floods yesterday morning in several neighborhoods of the town, damaging dozens of homes and blocking main roads.

Fortunately, no lives were lost thanks to the quick response of Civil Protection teams, who rescued trapped families using boats. Local youth volunteers and Red Crescent members immediately opened school shelters and distributed warm meals, blankets, and clean water.

"Seeing everyone help strangers gave us hope," said a local resident as cleanup work began today.`,
  },
  {
    id: "2as-disasters-solidarity-speech",
    title: "Charity & Volunteering During Crises",
    unit: "Unit 4: No Man is an Island",
    genre: "Opinion Composition / Speech",
    layoutType: "speech",
    years: ["2AS"],
    branches: ["SCI_TECH", "GESTION", "LETTRES_PHILO", "LANGUES"],
    targetWords: "100–120 words",
    promptText:
      "Write an opinion composition or speech (100–120 words) highlighting the importance of charity, youth volunteering, and community solidarity during natural disasters and social crises.",
    guidedNotes: [
      "Explain why no single person can survive crises alone ('No man is an island').",
      "Give examples of youth solidarity (donating blood, food drives, Red Crescent volunteering).",
      "Encourage classmates to take part in community service.",
    ],
    sampleDraft: `Dear classmates,

As the proverb says, "No man is an island." During natural disasters like earthquakes or floods, human solidarity becomes our greatest strength.

Money alone cannot comfort frightened families; people also need kindness, teamwork, and quick support. Young citizens can make a huge difference by joining volunteer clubs, organizing food and clothing drives, or helping neighbors in need. When we stand together in difficult times, our community becomes stronger and more hopeful.

Let us always be ready to lend a helping hand. Thank you for listening.`,
  },

  // --- 2AS Economy & Management (2AS GE) — Business is Business ---
  {
    id: "2as-business-formal-letter",
    title: "Formal Business Letter (Complaint / Enquiry)",
    unit: "Unit: Business is Business",
    genre: "Formal Business Letter",
    layoutType: "formal_letter",
    years: ["2AS"],
    branches: ["GESTION"],
    targetWords: "100–120 words",
    promptText:
      "Write a formal business letter (100–120 words) of complaint, apology, enquiry, or order to a supplier or company regarding delayed delivery or damaged equipment.",
    guidedNotes: [
      "Include sender/recipient details, date, and formal salutation (Dear Sir/Madam,).",
      "State the order reference, the exact issue or request, and expected action (refund/replacement).",
      "Close formally with Yours faithfully or Yours sincerely.",
    ],
    sampleDraft: `Dear Sir/Madam,

I am writing to complain about an order of twenty office printers (Reference #4521) that our company placed on October 10th.

Although your catalogue promised delivery within five working days, the shipment arrived two weeks late. Moreover, three printers were damaged and do not switch on properly.

Therefore, I kindly ask you to replace the three defective printers before the end of this week or issue a full refund for them. I look forward to your prompt reply.

Yours faithfully,
Karim Mansouri
Purchasing Manager`,
  },
  {
    id: "2as-business-good-manager",
    title: "Qualities of a Successful Manager",
    unit: "Unit: Business is Business",
    genre: "Expository Article / Essay",
    layoutType: "essay",
    years: ["2AS"],
    branches: ["GESTION"],
    targetWords: "100–120 words",
    promptText:
      "Write an expository essay or article (100–120 words) explaining the qualities of a good manager or leader and the keys to running an efficient, successful company.",
    guidedNotes: [
      "Leadership qualities: clear communication, fairness, organization, accountability.",
      "Company efficiency: teamwork, motivating employees, customer satisfaction.",
      "Conclusion: good management balances profit with respect for workers.",
    ],
    sampleDraft: `Running a successful company requires much more than money; it depends mainly on having a skilled and ethical manager.

First, a good manager must communicate clearly, organize tasks wisely, and listen to employees' ideas. Fairness and honesty are equally important because workers feel motivated when their efforts are respected. Furthermore, an effective leader sets clear goals, controls product quality, and puts customer satisfaction first.

In conclusion, strong management combines smart planning with human respect to achieve lasting business success.`,
  },
  {
    id: "2as-business-company-profile",
    title: "Company Profile & Service Standards",
    unit: "Unit: Business is Business",
    genre: "Company Profile / Report",
    layoutType: "report",
    years: ["2AS"],
    branches: ["GESTION"],
    targetWords: "100–120 words",
    promptText:
      "Write a company profile or short report (100–120 words) describing a real or imagined Algerian business's structure, main products or services, goals, and customer service standards.",
    guidedNotes: [
      "Company name, sector, founding background, and team structure.",
      "Core products/services and quality commitments.",
      "Future growth goals and customer care promise.",
    ],
    sampleDraft: `Company Profile: Atlas Eco-Packaging

Founded in 2021 in Setif, Atlas Eco-Packaging is a medium-sized Algerian company that manufactures recyclable paper bags and food boxes for bakeries and supermarkets.

The company employs forty-five skilled workers across production, quality control, and customer delivery departments. Its main goal is to replace harmful plastic bags with affordable, durable paper packaging. Atlas Eco-Packaging also guarantees fast nationwide delivery and responsive customer service.

In the next five years, the company aims to expand exports across North Africa.`,
  },

  // --- 2AS Literature & Philosophy / Foreign Languages — Signs of the Time ---
  {
    id: "2as-signs-past-vs-present",
    title: "Past vs. Present Lifestyles",
    unit: "Unit: Signs of the Time",
    genre: "Comparative Composition / Essay",
    layoutType: "essay",
    years: ["2AS"],
    branches: ["LETTRES_PHILO", "LANGUES"],
    targetWords: "100–120 words",
    promptText:
      "Write a comparative essay (100–120 words) comparing past and present lifestyles in Algeria (food, clothing, housing, transport, or entertainment) using 'used to' and comparison linkers.",
    guidedNotes: [
      "Past: traditional home-cooked meals, family gatherings, simpler transport (used to…).",
      "Present: fast food, modern apartments, smartphones, faster travel.",
      "Balance what was gained (comfort) and what we should preserve (family warmth).",
    ],
    sampleDraft: `Over the past fifty years, lifestyles in Algeria have changed dramatically in food, housing, and entertainment.

In the past, families used to live in large traditional houses and gather every evening around home-cooked meals. Children played outdoor games in the neighborhood, and people walked or used simple transport. Today, however, many people live in modern apartments, rely on cars and smartphones, and often eat fast food because of busy schedules.

While modern life brings great comfort and speed, I believe we should still keep our parents' healthy meals and strong family ties.`,
  },
  {
    id: "2as-signs-future-50-years",
    title: "Life, Schools & Cities in 50 Years",
    unit: "Unit: Signs of the Time",
    genre: "Predictive Essay / Article",
    layoutType: "essay",
    years: ["2AS"],
    branches: ["LETTRES_PHILO", "LANGUES"],
    targetWords: "100–120 words",
    promptText:
      "Write a predictive essay or article (100–120 words) imagining how daily life, schools, and cities will change in the next 50 years using future forms and modals of probability (will, may, might).",
    guidedNotes: [
      "Schools: smart classrooms, virtual labs, AI tutors.",
      "Cities & transport: green solar buildings, electric autonomous transport.",
      "Give a thoughtful closing prediction about human connection.",
    ],
    sampleDraft: `Over the next fifty years, daily life, education, and urban cities will undergo remarkable changes.

Schools will likely move beyond paper textbooks to interactive virtual laboratories and personalized AI tutors that help each student learn at their own pace. Meanwhile, cities may become greener, powered by solar roofs and electric driverless buses that reduce traffic and pollution.

However, despite these smart inventions, human warmth, dedicated teachers, and real friendships will remain the heart of society.`,
  },
  {
    id: "2as-signs-fast-food-generation-gap",
    title: "Fast Food vs. Traditional Diet / Generation Gap",
    unit: "Unit: Signs of the Time",
    genre: "Opinion Article",
    layoutType: "article",
    years: ["2AS"],
    branches: ["LETTRES_PHILO", "LANGUES"],
    targetWords: "100–120 words",
    promptText:
      "Write an opinion article (100–120 words) either comparing fast food with traditional healthy cooking OR explaining how to bridge the generation gap between parents and teenagers.",
    guidedNotes: [
      "Introduce the modern lifestyle trend clearly.",
      "Present two well-supported reasons or examples.",
      "Offer practical advice for teens and families.",
    ],
    sampleDraft: `Today, a noticeable generation gap often creates misunderstandings between Algerian parents and teenagers.

First, parents grew up with slower communication and strict traditions, whereas teenagers live in a fast digital world full of smartphones and social media. As a result, adults sometimes view modern hobbies as a waste of time, while teens feel misunderstood.

To bridge this gap, both generations must communicate patiently: teens should listen to their parents' wise experience, and parents should try to understand modern youth challenges.`,
  },

  // --- 2AS LPH / FL — News and Tales / Science or Fiction ---
  {
    id: "2as-fiction-narrative-story",
    title: "Imaginative Sci-Fi or Folk Tale",
    unit: "Unit: News and Tales / Science or Fiction",
    genre: "Narrative Story (Folk Tale / Sci-Fi)",
    layoutType: "narrative",
    years: ["2AS"],
    branches: ["LETTRES_PHILO", "LANGUES"],
    targetWords: "100–120 words",
    promptText:
      "Write an imaginative science-fiction story or traditional folk tale (100–120 words) featuring a surprising discovery, clear setting, past tenses, and a meaningful ending.",
    guidedNotes: [
      "Introduce the setting and protagonist (e.g., a young astronaut, inventor, or traveler).",
      "Describe a sudden challenge or mysterious event.",
      "Resolve the conflict and leave the reader with a clear message.",
    ],
    sampleDraft: `In the year 2120, young engineer Lina was testing a weather satellite inside her desert observatory when an unknown signal flashed across her screen.

At first, she thought the computer had broken down, because no ships were flying nearby. While she was decoding the message, she realized it came from an ancient underground solar station buried beneath the Sahara dunes.

She shared the discovery with her team, proving that old wisdom and modern science could work together to power the planet cleanly.`,
  },
  {
    id: "2as-fiction-inspires-inventions",
    title: "How Science Fiction Inspires Real Inventions",
    unit: "Unit: News and Tales / Science or Fiction",
    genre: "Argumentative Essay",
    layoutType: "essay",
    years: ["2AS"],
    branches: ["LETTRES_PHILO", "LANGUES"],
    targetWords: "100–120 words",
    promptText:
      "Write an argumentative essay (100–120 words) showing how science-fiction stories and literature inspire real scientific inventions (such as submarines, space travel, or smart devices).",
    guidedNotes: [
      "Show examples of ideas that started in books/films before becoming reality.",
      "Explain how imagination pushes engineers and scientists to innovate.",
      "Conclude on the link between literature and scientific progress.",
    ],
    sampleDraft: `At first glance, science fiction and engineering seem worlds apart, yet imaginative stories have repeatedly inspired real inventions.

For example, Jules Verne described electric submarines and journeys to the moon long before engineers built them. Similarly, classic sci-fi films imagined handheld communicators and video calls decades before modern smartphones existed. By asking bold "what if?" questions, writers encourage young scientists to dream beyond current limits.

Therefore, literature does not merely entertain readers; it often lights the spark for future technological breakthroughs.`,
  },

  // ===========================================================================
  // 3RD YEAR SECONDARY SCHOOL / BAC (3AS) — New Prospects
  // ===========================================================================

  // --- 3AS Unit 1: Ill-Gotten Gains Never Prosper (Ethics in Business — All Streams) ---
  {
    id: "3as-ethics-corruption-article",
    title: "Causes & Solutions to Combat Corruption",
    unit: "Ethics in Business",
    genre: "Opinion / Expository Newspaper Article",
    layoutType: "article",
    years: ["3AS"],
    branches: ["SCI_TECH", "GESTION", "LETTRES_PHILO", "LANGUES"],
    targetWords: "80–120 words",
    promptText:
      "Write an opinion or expository newspaper article (80–120 words) analyzing the causes and effects of corruption (bribery, embezzlement, tax evasion, nepotism) and proposing effective solutions to fight it.",
    guidedNotes: [
      "Causes: greed, weak law enforcement, lack of transparency.",
      "Effects: unequal opportunities, poor public services, slowed economic growth.",
      "Solutions: strict anti-corruption laws, digital transparency, civic education.",
    ],
    sampleDraft: `Corruption—through bribery, embezzlement, tax evasion, and nepotism—remains one of the greatest obstacles to economic and social progress.

This unethical behavior is often caused by greed, weak legal controls, and a lack of workplace transparency. As a result, honest citizens lose equal opportunities, public hospitals and schools suffer from poor funding, and foreign investors lose trust.

To eradicate corruption, authorities must enforce strict laws without exception, digitize public services, and educate young people about integrity.`,
  },
  {
    id: "3as-ethics-counterfeiting",
    title: "Dangers of Counterfeit Products",
    unit: "Ethics in Business",
    genre: "Argumentative Composition / Essay",
    layoutType: "essay",
    years: ["3AS"],
    branches: ["SCI_TECH", "GESTION", "LETTRES_PHILO", "LANGUES"],
    targetWords: "80–120 words",
    promptText:
      "Write an argumentative composition of about 80–120 words explaining why consumers buy counterfeit and pirated goods, how they harm public health and the national economy, and what measures can stop this phenomenon.",
    guidedNotes: [
      "Fake medicines & cosmetics cause allergies, poisoning, and chronic illnesses.",
      "Tax evasion and loss of revenue for honest companies and the national economy.",
      "Stricter laws, heavy fines, and consumer awareness campaigns.",
    ],
    sampleDraft: `Nowadays, counterfeit products become a very big problem in our society. Many people buy fake things because they are cheap, however they do not know the dangers.

First, fake medicines and food are very bad for the health of consumers and can make people sick. Second, counterfeiting destroy the national economy because honest companies lose money and don't pay taxes.

Finally, the government must make strong laws and give big punishments to smugglers. Also, citizens should stop buying fake goods to protect their country.`,
  },
  {
    id: "3as-ethics-anticorruption",
    title: "Anti-Corruption Speech / Campaign Manifesto",
    unit: "Ethics in Business",
    genre: "Public Speech / Campaign Manifesto",
    layoutType: "speech",
    years: ["3AS"],
    branches: ["SCI_TECH", "GESTION", "LETTRES_PHILO", "LANGUES"],
    targetWords: "80–120 words",
    promptText:
      "Write a speech or campaign manifesto (80–120 words) for a mayoral candidate or student leader fighting corruption and child labor while promoting integrity and transparency.",
    guidedNotes: [
      "Greet your audience and state your anti-corruption mission.",
      "Explain how bribery, nepotism, and child exploitation harm youth and society.",
      "Pledge transparency, fair opportunities, and civic responsibility.",
    ],
    sampleDraft: `Dear classmates, today we celebrate Anti-Corruption Day. Corruption like bribery and nepotism is a very dangerous phenomenon that stops our country from developing.

When people take bribes, honest students and workers lose their rights and public projects become bad quality. But if we choose integrity and transparency, everyone gets equal chances and our economy grows strong.

In the end, fighting corruption starts with us as young citizens. Let us be honest in school and in our future jobs to make a better Algeria.`,
  },
  {
    id: "3as-ethics-code-of-ethics",
    title: "Code / Charter of Professional Ethics",
    unit: "Ethics in Business",
    genre: "Code / Charter of Ethics",
    layoutType: "charter_guide",
    years: ["3AS"],
    branches: ["SCI_TECH", "GESTION", "LETTRES_PHILO", "LANGUES"],
    targetWords: "80–120 words",
    promptText:
      "Draft a Code or Charter of Ethics (80–120 words) setting clear moral rules for a specific profession (such as doctors, teachers, or businesspeople).",
    guidedNotes: [
      "Title + short intro explaining why ethics matter in that profession.",
      "5–6 clear rules using modals (must, mustn't, should, ought to).",
      "Cover honesty, fairness, confidentiality, and refusal of bribes.",
    ],
    sampleDraft: `Code of Ethics for Honest Businesspeople

Ethical conduct is the foundation of public trust and sustainable economic growth. Every business owner and manager must respect these core rules:

1. Businesses must sell safe, authentic products and clearly label ingredients and expiry dates.
2. Managers mustn't offer or accept bribes to win contracts or avoid taxes.
3. Employers must pay fair wages and never exploit child labor.
4. Companies should protect customer privacy and compete honestly in the market.`,
  },
  {
    id: "3as-ethics-whistleblowing-letter",
    title: "Formal Letter Reporting Unethical Practices",
    unit: "Ethics in Business",
    genre: "Formal Letter of Complaint / Whistleblowing",
    layoutType: "formal_letter",
    years: ["3AS"],
    branches: ["SCI_TECH", "GESTION", "LETTRES_PHILO", "LANGUES"],
    targetWords: "80–120 words",
    promptText:
      "Write a formal letter of complaint or whistleblowing (80–120 words) addressed to a company director or consumer authority reporting unethical business practices or workplace violations.",
    guidedNotes: [
      "Formal opening (Dear Sir/Madam,) and clear statement of purpose.",
      "Describe the violation objectively (e.g., unsafe products, bribery, unfair treatment).",
      "Request investigation/action and close with Yours faithfully.",
    ],
    sampleDraft: `Dear Sir/Madam,

I am writing to report serious unethical practices occurring inside the packaging warehouse where I am employed.

Over the past month, a supervisor has been changing expiry dates on unsold food cartons and asking workers to ignore safety inspections. Despite several polite warnings from staff, the practice has continued, putting consumers' health at serious risk.

I kindly urge your inspection committee to investigate this matter urgently and take appropriate legal action.

Yours faithfully,
An Anonymous Employee`,
  },

  // --- 3AS Unit 2: Safety First (Advertising, Consumers & Safety — SCI_TECH, GESTION) ---
  {
    id: "3as-safety-advertising-effects",
    title: "Effects of Advertising on Consumers & Teens",
    unit: "Safety First",
    genre: "Argumentative Composition / Essay",
    layoutType: "essay",
    years: ["3AS"],
    branches: ["SCI_TECH", "GESTION"],
    targetWords: "80–120 words",
    promptText:
      "Write an argumentative composition (80–120 words) weighing the positive and negative effects of advertising on consumers, especially children and teenagers.",
    guidedNotes: [
      "Positive: informs buyers about new products, creates jobs, encourages competition.",
      "Negative: manipulative claims, impulsive spending, promoting unhealthy snacks to kids.",
      "Conclude with your stance on regulating misleading ads.",
    ],
    sampleDraft: `Advertising surrounds modern consumers on television, billboards, and social media, sparking debate about its real impact.

On one hand, honest adverts inform people about useful products, lower prices through competition, and support businesses. On the other hand, manipulative commercials often push teenagers and children to buy unnecessary gadgets or unhealthy sugary snacks by making false promises.

In conclusion, while advertising is necessary for commerce, authorities should strictly ban misleading claims and protect young consumers.`,
  },
  {
    id: "3as-safety-junkfood",
    title: "Fast-Food Ads & Teenagers' Health",
    unit: "Safety First",
    genre: "Expository / Cause-Effect Article",
    layoutType: "article",
    years: ["3AS"],
    branches: ["SCI_TECH", "GESTION"],
    targetWords: "80–120 words",
    promptText:
      "Write an expository cause-and-effect article (80–120 words) discussing junk food vs. healthy eating habits, the rise of obesity, and practical solutions for teenagers.",
    guidedNotes: [
      "Causes: aggressive fast-food ads, busy lifestyles, sugary drinks.",
      "Effects: obesity, diabetes, fatigue, poor concentration at school.",
      "Solutions: balanced home meals, sports, nutrition education.",
    ],
    sampleDraft: `In recent years, fast-food advertisements are everywhere on television and social media. They show delicious burgers and sodas that push teenagers to eat unhealthy food every day.

This bad habit causes many health problems like obesity, diabetes, and tiredness at school. Teens stop eating home-cooked meals and prefer snacks full of sugar and fat.

To solve this problem, parents should prepare balanced meals with fruits and vegetables, and schools must teach students about good nutrition.`,
  },
  {
    id: "3as-safety-consumer-speech",
    title: "Consumer Rights & Spotting Misleading Ads",
    unit: "Safety First",
    genre: "Public Speech / Consumer Advice Leaflet",
    layoutType: "speech",
    years: ["3AS"],
    branches: ["SCI_TECH", "GESTION"],
    targetWords: "80–120 words",
    promptText:
      "Write a public speech or consumer advice leaflet (80–120 words) educating citizens on their consumer rights and how to avoid deceptive marketing.",
    guidedNotes: [
      "Greet citizens and warn against too-good-to-be-true adverts.",
      "Give smart tips: check expiry dates, ingredients, labels, and receipts.",
      "Encourage reporting scams to consumer protection associations.",
    ],
    sampleDraft: `Ladies and gentlemen,

As consumers, we make purchasing decisions every day, yet misleading advertisements often tempt us into buying unsafe or overpriced products.

To protect your family and your wallet, you must become an alert shopper. Always read food labels carefully, check expiry dates, and verify warranty terms before paying. Never trust miracle adverts online without checking real reviews, and always keep your receipt so you can report defective goods to consumer protection associations.

Smart consumers build an honest market. Thank you for your attention.`,
  },
  {
    id: "3as-safety-complaint-letter",
    title: "Formal Complaint Over a Defective Product",
    unit: "Safety First",
    genre: "Formal Letter of Complaint",
    layoutType: "formal_letter",
    years: ["3AS"],
    branches: ["SCI_TECH", "GESTION"],
    targetWords: "80–120 words",
    promptText:
      "Write a formal letter of complaint (80–120 words) to a company or store manager regarding a defective product, expired food item, or misleading advertisement.",
    guidedNotes: [
      "Formal salutation (Dear Sir/Madam,) + date/place of purchase.",
      "Explain the defect or health hazard clearly and calmly.",
      "Demand a refund, replacement, or apology and close with Yours faithfully.",
    ],
    sampleDraft: `Dear Sir/Madam,

I am writing to complain about a blender I purchased from your store on November 12th (Receipt #893).

Although the advertisement promised a durable stainless-steel motor, the appliance overheated and stopped working after only two days of normal use. Furthermore, it gave off a burning plastic smell that could pose a safety hazard.

Therefore, I expect a full refund or an immediate replacement with a safe model within seven days.

Yours faithfully,
Meriem Haddad`,
  },

  // --- 3AS Unit 3: Are We Alone? (Astronomy & The Solar System — SCI_TECH, GESTION) ---
  {
    id: "3as-astronomy-space",
    title: "Is Space Exploration Worth the Cost?",
    unit: "Astronomy & The Solar System",
    genre: "Argumentative Composition / Essay",
    layoutType: "essay",
    years: ["3AS"],
    branches: ["SCI_TECH", "GESTION"],
    targetWords: "80–120 words",
    promptText:
      "Some people think spending billions on space exploration is a waste of public money, while others believe it is a vital investment for humanity. Write an argumentative essay (80–120 words) giving your point of view.",
    guidedNotes: [
      "Opponents: huge budgets could fight poverty, hunger, and diseases on Earth.",
      "Supporters: weather & GPS satellites, telecommunications, medical spin-offs, planetary defense.",
      "Conclusion: clear thesis balancing Earth's needs and scientific discovery.",
    ],
    sampleDraft: `Every year, governments spend huge amounts of money on space exploration. While some people think this money should solve poverty and hunger on Earth, I believe space research brings important benefits to humanity.

On one hand, millions of people still need clean water, schools, and hospitals. On the other hand, satellites help us forecast the weather, protect crops, and improve internet communication around the world. Also, space technology creates new medical inventions.

In conclusion, space exploration is not a waste of money because it helps science and makes daily life better on Earth.`,
  },
  {
    id: "3as-astronomy-planet-mission",
    title: "Describing a Planet or Space Mission",
    unit: "Astronomy & The Solar System",
    genre: "Expository Article / Descriptive Paragraph",
    layoutType: "article",
    years: ["3AS"],
    branches: ["SCI_TECH", "GESTION"],
    targetWords: "80–120 words",
    promptText:
      "Write an expository article or descriptive paragraph (80–120 words) describing a planet in our solar system (such as Mars or Saturn) or a major space mission.",
    guidedNotes: [
      "Give key facts: size, distance from the Sun, surface/atmosphere features.",
      "Explain why scientists study it (search for water, signs of life, future missions).",
      "Keep tone informative and use clear astronomical vocabulary.",
    ],
    sampleDraft: `Mars, often called the Red Planet because of the iron oxide covering its rocky surface, is the fourth planet from the Sun in our solar system.

Roughly half the size of Earth, Mars has a thin carbon-dioxide atmosphere, freezing temperatures, and giant extinct volcanoes like Olympus Mons. Because rovers have discovered signs of ancient riverbeds and frozen polar ice, scientists believe Mars may once have held liquid water.

Studying Mars helps astronomers understand planetary evolution and prepare for future human missions.`,
  },
  {
    id: "3as-astronomy-protect-earth-speech",
    title: "Speech to Protect Planet Earth",
    unit: "Astronomy & The Solar System",
    genre: "Public Speech",
    layoutType: "speech",
    years: ["3AS"],
    branches: ["SCI_TECH", "GESTION"],
    targetWords: "80–120 words",
    promptText:
      "Write a public speech (80–120 words) urging world leaders to protect Earth—our only home—from environmental destruction, climate change, and space debris/asteroid threats.",
    guidedNotes: [
      "Address world leaders and highlight Earth's uniqueness in the solar system.",
      "Warn against pollution, global warming, and reckless space debris.",
      "Call for urgent international action and close formally.",
    ],
    sampleDraft: `Ladies and gentlemen, world leaders,

As astronomers search the universe for distant habitable planets, we must remember a simple truth: Earth remains humanity's only proven home.

Yet reckless pollution, deforestation, and greenhouse gases are warming our atmosphere, while growing space debris threatens the satellites we depend on every day. Instead of neglecting our planet, nations must work together immediately to cut carbon emissions, protect oceans, and clean Earth's orbit.

Saving our blue planet is the greatest mission of our generation. Thank you for your attention.`,
  },

  // --- 3AS Unit 4: We Are Family! (Feelings & Emotions — All Streams) ---
  {
    id: "3as-feelings-friendship-empathy",
    title: "Friendship, Family Support & Empathy",
    unit: "We Are Family!",
    genre: "Expository / Reflective Composition",
    layoutType: "essay",
    years: ["3AS"],
    branches: ["SCI_TECH", "GESTION", "LETTRES_PHILO", "LANGUES"],
    targetWords: "80–120 words",
    promptText:
      "Write an expository or reflective composition (80–120 words) explaining the vital role of friendship, family support, and empathy in overcoming life's hardships and exam pressure.",
    guidedNotes: [
      "Introduce why emotional support matters as much as material success.",
      "Show how caring family and true friends reduce loneliness and build resilience.",
      "Conclude on showing kindness and listening to others.",
    ],
    sampleDraft: `During stressful times like preparing for the BAC exam, academic success depends not only on studying hard, but also on family support and loyal friendships.

When students feel overwhelmed or disappointed by a low grade, encouraging words from parents and empathetic friends give them strength to keep trying. Sharing worries openly reduces loneliness and builds emotional resilience. Likewise, being a caring listener for others creates a warm, trusting circle around us.

In short, love, friendship, and empathy help us overcome life's hardest moments.`,
  },
  {
    id: "3as-feelings-humor-wellbeing",
    title: "Humor, Optimism & Mental Well-Being",
    unit: "We Are Family!",
    genre: "Magazine Article",
    layoutType: "article",
    years: ["3AS"],
    branches: ["SCI_TECH", "GESTION", "LETTRES_PHILO", "LANGUES"],
    targetWords: "80–120 words",
    promptText:
      "Write a magazine article (80–120 words) explaining how humor, optimism, and emotional intelligence reduce daily stress and improve students' mental well-being.",
    guidedNotes: [
      "Catchy headline + relatable hook about student stress.",
      "Explain benefits of laughter, positive thinking, and managing anger/anxiety.",
      "End with 2 practical habits for staying optimistic.",
    ],
    sampleDraft: `Laugh More, Stress Less: Why Optimism Matters at School

Between weekly tests and family expectations, high school students often feel anxious. Fortunately, humor and emotional intelligence offer powerful natural relief.

Laughing with friends relaxes tense muscles, improves mood, and helps the brain focus better during revision. Similarly, an optimistic attitude turns failures into useful lessons instead of reasons to quit. Recognizing our emotions calmly also prevents unnecessary arguments.

To protect your mental well-being, take short daily breaks to laugh, talk openly, and celebrate small progress.`,
  },
  {
    id: "3as-feelings-cultural-emotions",
    title: "How Different Cultures Express Emotions",
    unit: "We Are Family!",
    genre: "Comparative Essay",
    layoutType: "essay",
    years: ["3AS"],
    branches: ["SCI_TECH", "GESTION", "LETTRES_PHILO", "LANGUES"],
    targetWords: "80–120 words",
    promptText:
      "Write a comparative essay (80–120 words) comparing how different cultures express feelings such as joy, grief, and hospitality (e.g., Algerian warmth vs. more reserved cultures).",
    guidedNotes: [
      "Explain that feelings are universal, while outward customs differ.",
      "Give concrete comparisons (hospitality, celebrations, expressing sympathy).",
      "Conclude that understanding cultural differences builds mutual respect.",
    ],
    sampleDraft: `Although all human beings share universal emotions such as joy, grief, and affection, different cultures express these feelings in unique ways.

In Algerian and Mediterranean societies, hospitality and sympathy are shown openly through warm greetings, large family gatherings, and sharing food with neighbors during weddings or funerals. In contrast, many Northern European cultures value privacy and express emotions more quietly in public, even when people care deeply inside.

Understanding these cultural differences prevents misunderstandings and teaches us to respect every tradition.`,
  },

  // --- 3AS Literature & Philosophy / Foreign Languages — Ancient Civilizations ---
  {
    id: "3as-civilizations-rise-and-fall",
    title: "Rise & Fall of Ancient Civilizations",
    unit: "Ancient Civilizations",
    genre: "Historical / Expository Essay",
    layoutType: "essay",
    years: ["3AS"],
    branches: ["LETTRES_PHILO", "LANGUES"],
    targetWords: "100–140 words",
    promptText:
      "Write a historical expository essay (100–140 words) analyzing the key factors behind the rise and fall of ancient civilizations (such as Mesopotamian, Egyptian, Greek, Roman, or Islamic civilizations).",
    guidedNotes: [
      "Factors of rise: fertile rivers, organized laws, trade, science & education.",
      "Factors of collapse: internal corruption, civil wars, invasions, epidemics/climate shifts.",
      "Lesson for modern societies.",
    ],
    sampleDraft: `Throughout history, great ancient civilizations—such as Mesopotamia, Ancient Egypt, Greece, Rome, and the Islamic civilization—rose to prominence before eventually declining.

Their prosperity grew from fertile river valleys, fair laws, thriving trade, and a deep respect for science and education. However, when rulers became corrupt and greedy, internal conflicts weakened unity, making empires vulnerable to foreign invasions, economic crises, and natural disasters.

Thus, history teaches modern nations that justice, knowledge, and social unity are essential to survive.`,
  },
  {
    id: "3as-civilizations-islamic-golden-age",
    title: "Contributions of Ancient Civilizations to Science",
    unit: "Ancient Civilizations",
    genre: "Informative Article",
    layoutType: "article",
    years: ["3AS"],
    branches: ["LETTRES_PHILO", "LANGUES"],
    targetWords: "100–140 words",
    promptText:
      "Write an informative article (100–140 words) highlighting the major contributions of ancient civilizations—especially the Islamic Golden Age—to modern science, medicine, mathematics, and architecture.",
    guidedNotes: [
      "Introduce how civilizations built upon each other's knowledge.",
      "Mention scholars and achievements (e.g., Al-Khwarizmi in algebra, Ibn Sina in medicine, Ibn al-Haytham in optics).",
      "Show how these discoveries shaped the modern world.",
    ],
    sampleDraft: `Modern science owes an immense debt to ancient civilizations, particularly the remarkable achievements of the Islamic Golden Age.

Scholars in Baghdad, Cordoba, and Kairouan translated earlier Greek and Indian works before making groundbreaking discoveries of their own. Al-Khwarizmi founded algebra, Ibn Sina wrote foundational medical encyclopedias used in Europe for centuries, and Ibn al-Haytham pioneered experimental optics. Meanwhile, magnificent mosques and libraries advanced architecture and astronomy.

These shared contributions prove that human progress flourishes whenever cultures exchange knowledge freely.`,
  },
  {
    id: "3as-civilizations-heritage",
    title: "Preserving Algeria's Historical Monuments",
    unit: "Ancient Civilizations",
    genre: "Public Speech / Persuasive Article",
    layoutType: "article",
    years: ["3AS"],
    branches: ["LETTRES_PHILO", "LANGUES"],
    targetWords: "100–140 words",
    promptText:
      "Write a persuasive article or public speech (100–140 words) urging authorities and citizens to preserve Algeria's historical monuments and UNESCO World Heritage sites (Timgad, Tipaza, Casbah, M'zab Valley).",
    guidedNotes: [
      "Mention Algeria's rich heritage sites (Timgad, Tipaza, the Casbah, M'zab Valley).",
      "Explain threats (neglect, vandalism, unplanned urbanization) and cultural/economic value.",
      "Propose preservation laws, restoration funding, and youth awareness.",
    ],
    sampleDraft: `Ancient civilizations left us great monuments, libraries, and traditions. Today, preserving cultural heritage and investing in education are very important for any nation that wants to progress.

First, historical sites like Timgad and the Casbah teach young generations about their identity and attract tourists, which helps the economy. Second, good education gives students the knowledge and skills they need to innovate and solve modern problems.

Therefore, authorities should protect historical monuments and build modern schools so our nation stays proud of its past and ready for the future.`,
  },
  {
    id: "3as-civilizations-modern-threats",
    title: "Major Threats Facing Modern Civilization",
    unit: "Ancient Civilizations",
    genre: "Reflective Composition",
    layoutType: "essay",
    years: ["3AS"],
    branches: ["LETTRES_PHILO", "LANGUES"],
    targetWords: "100–140 words",
    promptText:
      "Write a reflective composition (100–140 words) examining the major threats to modern civilization—such as nuclear weapons, climate change, pandemics, and cultural alienation—and how humanity can survive them.",
    guidedNotes: [
      "Identify 2–3 major global threats clearly.",
      "Compare modern global risks with why past empires collapsed.",
      "Call for peace, scientific cooperation, and ethical responsibility.",
    ],
    sampleDraft: `Although modern civilization enjoys unprecedented scientific and medical progress, it faces grave threats that could endanger humanity's future.

First, nuclear weapons and regional wars risk devastating entire nations within hours. Second, rapid climate change, pollution, and global pandemics remind us how fragile human life remains. Furthermore, blind consumerism and cultural alienation weaken social solidarity. Just as ancient empires fell when they ignored warning signs, modern humanity cannot afford selfishness.

Only peaceful diplomacy, environmental responsibility, and ethical science can secure our future.`,
  },

  // --- 3AS Literature & Philosophy / Foreign Languages — Schools: Different and Alike ---
  {
    id: "3as-education-compare-systems",
    title: "Comparing Two Education Systems",
    unit: "Schools: Different and Alike",
    genre: "Comparative Composition / Essay",
    layoutType: "essay",
    years: ["3AS"],
    branches: ["LETTRES_PHILO", "LANGUES"],
    targetWords: "100–140 words",
    promptText:
      "Write a comparative essay (100–140 words) comparing two education systems (for example, Algeria vs. Finland, the UK, or the USA) in terms of school schedules, exams, and student life.",
    guidedNotes: [
      "Compare structure, class sizes, continuous assessment vs. final BAC/national exams.",
      "Highlight strengths and differences using comparison linkers (whereas, similarly, unlike).",
      "Suggest one positive practice worth adopting.",
    ],
    sampleDraft: `While every country values schooling, education systems such as Algeria's and Finland's differ noticeably in structure and assessment.

In Algeria, high school students follow a unified national curriculum with regular tests leading to the decisive BAC exam, whereas Finnish schools have smaller classes, shorter daily hours, and fewer standardized exams. However, both systems provide free public education and recognize the vital role of teachers.

Adopting Finland's focus on practical projects and lower exam stress could greatly enrich our classrooms.`,
  },
  {
    id: "3as-education-dropout-violence",
    title: "Remedies for School Dropout & Violence",
    unit: "Schools: Different and Alike",
    genre: "Cause-Effect / Problem-Solution Article",
    layoutType: "article",
    years: ["3AS"],
    branches: ["LETTRES_PHILO", "LANGUES"],
    targetWords: "100–140 words",
    promptText:
      "Write a problem-solution article (100–140 words) investigating the causes of school dropout, exam failure, or school violence and proposing realistic remedies.",
    guidedNotes: [
      "Causes: overcrowded classes, lack of guidance, social problems, peer pressure.",
      "Consequences: unemployment, wasted youth potential, unsafe school climate.",
      "Solutions: psychological counselors, extracurricular clubs, parent-school partnership.",
    ],
    sampleDraft: `School dropout and violence are growing concerns that threaten students' academic success and future careers.

These problems often stem from overcrowded classrooms, lack of emotional guidance, family poverty, and negative peer pressure. Consequently, many teenagers leave school early without qualifications, facing unemployment and social exclusion, while violence creates fear inside classrooms.

To solve this crisis, schools must hire trained counselors, offer engaging sports and cultural clubs, and strengthen regular communication between parents and teachers.`,
  },
  {
    id: "3as-education-open-letter-reforms",
    title: "Open Letter to Reform Education",
    unit: "Schools: Different and Alike",
    genre: "Public Speech / Open Letter",
    layoutType: "formal_letter",
    years: ["3AS"],
    branches: ["LETTRES_PHILO", "LANGUES"],
    targetWords: "100–140 words",
    promptText:
      "Write a public speech or open letter to the Minister of Education (100–140 words) proposing practical reforms to build the ideal school (modern science labs, updated curricula, teacher training, smaller classes).",
    guidedNotes: [
      "Formal salutation (Dear Minister of Education, / Ladies and gentlemen,).",
      "Propose 3 concrete reforms (digital labs, practical skills, teacher support).",
      "Close respectfully emphasizing students' ambition.",
    ],
    sampleDraft: `Dear Minister of Education,

I am writing as a final-year secondary school student to share practical proposals for building modern, inspiring schools across Algeria.

First, classrooms need smaller student numbers and well-equipped science and language laboratories so learning becomes hands-on rather than purely theoretical. Second, updating curricula to include critical thinking and digital skills will better prepare graduates for university and modern jobs. Finally, supporting teachers with continuous training will raise educational quality nationwide.

Thank you for your attention and dedication to Algerian youth.

Yours respectfully,
Amira Khelifi`,
  },
  {
    id: "3as-education-online-vs-classroom",
    title: "Online Learning vs. Traditional Classrooms",
    unit: "Schools: Different and Alike",
    genre: "Argumentative Essay",
    layoutType: "essay",
    years: ["3AS"],
    branches: ["LETTRES_PHILO", "LANGUES"],
    targetWords: "100–150 words",
    promptText:
      "Write an argumentative essay (100–150 words) discussing distance/online learning versus traditional face-to-face classroom education, and state which approach works best.",
    guidedNotes: [
      "Online learning: flexible schedule, rich digital resources, accessible anywhere.",
      "Face-to-face classrooms: direct teacher feedback, discipline, social interaction.",
      "Conclusion: blended learning or why human interaction remains irreplaceable.",
    ],
    sampleDraft: `With the rapid growth of digital platforms, many learners compare distance online education with traditional face-to-face classrooms.

On one hand, online learning offers flexible schedules, recorded video lessons, and equal access for students living in remote areas. On the other hand, physical classrooms provide immediate teacher feedback, daily discipline, laboratory experiments, and essential social interaction among peers—things screens cannot easily replace.

In conclusion, while online courses are a valuable supplement, traditional classrooms combined with smart digital tools remain the most effective way to learn.`,
  },
];
