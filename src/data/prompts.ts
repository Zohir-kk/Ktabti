import type { StudyBranch, StudyYear } from "@/schemas/evaluation";

export interface WritingPrompt {
  id: string;
  title: string;
  unit: string;
  genre:
    | "Opinion Article"
    | "Speech"
    | "Expository Essay"
    | "Argumentative Essay"
    | "Essay";
  years: StudyYear[];
  branches: StudyBranch[];
  targetWords: string;
  promptText: string;
  guidedNotes?: string[];
  sampleDraft: string;
}

export const WRITING_PROMPTS: WritingPrompt[] = [
  {
    id: "3as-ethics-counterfeiting",
    title: "Dangers of Counterfeit Products",
    unit: "Ethics in Business",
    genre: "Opinion Article",
    years: ["3AS"],
    branches: ["SCI_TECH", "GESTION", "LETTRES_PHILO", "LANGUES"],
    targetWords: "80–120 words",
    promptText:
      "Write an opinion article of about 80–120 words for your school magazine explaining the dangers of counterfeit products on consumers' health and the national economy, and suggest measures to fight this phenomenon.",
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
    title: "Fighting Corruption & Building Integrity",
    unit: "Ethics in Business",
    genre: "Speech",
    years: ["3AS"],
    branches: ["SCI_TECH", "GESTION", "LETTRES_PHILO", "LANGUES"],
    targetWords: "80–120 words",
    promptText:
      "Write a speech to deliver to your classmates on Anti-Corruption Day highlighting how integrity and transparency build a prosperous society.",
    guidedNotes: [
      "Greet your classmates and introduce Anti-Corruption Day.",
      "Explain how bribery and nepotism hurt youth opportunities and public services.",
      "Call for honesty, transparency, and civic responsibility.",
    ],
    sampleDraft: `Dear classmates, today we celebrate Anti-Corruption Day. Corruption like bribery and nepotism is a very dangerous phenomenon that stops our country from developing.

When people take bribes, honest students and workers lose their rights and public projects become bad quality. But if we choose integrity and transparency, everyone gets equal chances and our economy grows strong.

In the end, fighting corruption starts with us as young citizens. Let us be honest in school and in our future jobs to make a better Algeria.`,
  },
  {
    id: "3as-safety-junkfood",
    title: "Fast-Food Ads & Teenagers' Health",
    unit: "Safety First",
    genre: "Expository Essay",
    years: ["3AS"],
    branches: ["SCI_TECH", "GESTION"],
    targetWords: "80–120 words",
    promptText:
      "Write an expository essay discussing the negative effects of fast-food advertisements on teenagers' eating habits and proposing healthy alternatives.",
    sampleDraft: `In recent years, fast-food advertisements are everywhere on television and social media. They show delicious burgers and sodas that push teenagers to eat unhealthy food every day.

This bad habit causes many health problems like obesity, diabetes, and tiredness at school. Teens stop eating home-cooked meals and prefer snacks full of sugar and fat.

To solve this problem, parents should prepare balanced meals with fruits and vegetables, and schools must teach students about good nutrition.`,
  },
  {
    id: "3as-astronomy-space",
    title: "Is Space Exploration Worth the Cost?",
    unit: "Astronomy & The Solar System",
    genre: "Argumentative Essay",
    years: ["3AS"],
    branches: ["SCI_TECH", "LANGUES"],
    targetWords: "100–150 words",
    promptText:
      "Some people think spending billions on space exploration is a waste of money, while others believe it benefits humanity. Write an argumentative essay giving your point of view.",
    sampleDraft: `Every year, governments spend huge amounts of money on space exploration. While some people think this money should solve poverty and hunger on Earth, I believe space research brings important benefits to humanity.

On one hand, millions of people still need clean water, schools, and hospitals. On the other hand, satellites help us forecast the weather, protect crops, and improve internet communication around the world. Also, space technology creates new medical inventions.

In conclusion, space exploration is not a waste of money because it helps science and makes daily life better on Earth.`,
  },
  {
    id: "3as-civilizations-heritage",
    title: "Cultural Heritage & Education",
    unit: "Ancient Civilizations",
    genre: "Opinion Article",
    years: ["3AS"],
    branches: ["LETTRES_PHILO", "LANGUES"],
    targetWords: "100–140 words",
    promptText:
      "Write an article for your school magazine explaining why preserving cultural heritage and investing in education are essential for a nation's progress.",
    sampleDraft: `Ancient civilizations left us great monuments, libraries, and traditions. Today, preserving cultural heritage and investing in education are very important for any nation that wants to progress.

First, historical sites like Timgad and the Casbah teach young generations about their identity and attract tourists, which helps the economy. Second, good education gives students the knowledge and skills they need to innovate and solve modern problems.

Therefore, authorities should protect historical monuments and build modern schools so our nation stays proud of its past and ready for the future.`,
  },
  {
    id: "2as-environment-plastic",
    title: "Plastic Pollution in Our Cities",
    unit: "Waste Not, Want Not",
    genre: "Essay",
    years: ["2AS"],
    branches: ["SCI_TECH", "GESTION", "LETTRES_PHILO", "LANGUES"],
    targetWords: "100–120 words",
    promptText:
      "Write a short essay explaining the causes and dangers of plastic pollution in Algerian cities, and suggest practical solutions students and municipalities can take.",
    sampleDraft: `Plastic pollution has become a big problem in many Algerian cities. People use plastic bags every day and throw them in streets and beaches instead of bins.

This pollution makes cities look dirty, kills sea animals, and blocks drains when it rains heavily. Also, burning plastic creates toxic smoke that harms our lungs.

To fix this situation, municipalities should put more recycling bins everywhere, and students can organize clean-up campaigns and use cloth bags instead of plastic ones.`,
  },
  {
    id: "1as-communication-smartphones",
    title: "Smartphones & Social Media for Teens",
    unit: "Communication",
    genre: "Essay",
    years: ["1AS"],
    branches: ["SCI_TECH", "LETTRES_PHILO"],
    targetWords: "80–100 words",
    promptText:
      "Write a short essay explaining the advantages and drawbacks of smartphones and social media for high school students, and suggest ways to use them wisely.",
    sampleDraft: `Today, almost every high school student has a smartphone and uses social media. These tools have many advantages because they help us search for lessons, watch educational videos, and talk with friends easily.

However, spending too many hours on phones has bad effects. Students waste study time, sleep late at night, and sometimes fail their exams.

In my opinion, students must organize their time, turn off notifications during homework, and use phones mainly for learning.`,
  },
];
