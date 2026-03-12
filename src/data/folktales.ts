export interface FolkTable {
  id: string;
  title: string;
  origin: string;
  summary: string;
  content: string[]; // Array of story segments for interactive narration
  moral: string;
  image: string;
}

export const FOLK_TALES: FolkTable[] = [
  {
    id: 'tortoise-and-wisdom',
    title: 'The Tortoise and the Pot of Wisdom',
    origin: 'Yoruba',
    summary: 'A greedy tortoise tries to keep all the world\'s wisdom for himself.',
    content: [
      "Once upon a time, in a land far away, there lived a tortoise named Ajapa. Ajapa was very clever, but he was also very greedy.",
      "One day, Ajapa decided that he wanted to be the wisest creature in the whole world. He went around collecting all the wisdom he could find and stuffed it into a large clay pot.",
      "He thought, 'If I hide this pot at the top of the tallest palm tree, no one else will ever be wise again!'",
      "Ajapa tied the pot to his belly and began to climb. But because the pot was in front of him, he couldn't get a good grip on the tree. He kept slipping and sliding.",
      "His young son, who was watching from below, called out, 'Father, why don't you tie the pot to your back? Then you can climb easily!'",
      "Ajapa stopped. He realized that even with all the wisdom in the pot, his small son was wiser than him in that moment. In his anger and shame, he dropped the pot.",
      "The pot shattered into a million pieces, and wisdom blew all over the world. That is why today, everyone has a little bit of wisdom, and no one has it all."
    ],
    moral: 'No one person can have all the wisdom in the world.',
    image: 'https://picsum.photos/seed/tortoise/800/600'
  },
  {
    id: 'why-sky-is-far',
    title: 'Why the Sky is Far Away',
    origin: 'Bini/Edo',
    summary: 'In the old days, the sky was very close to the earth and people could eat it.',
    content: [
      "Long ago, the sky was so close to the earth that people didn't need to farm. Whenever they were hungry, they just reached up, broke off a piece of the sky, and ate it.",
      "The sky was delicious! Sometimes it tasted like pounded yam, and other times like sweet corn or fresh fruit.",
      "But the sky had one rule: 'Do not take more than you can eat. Do not waste my gift.'",
      "For a long time, people were careful. But one day, a greedy woman named Adaze took a huge piece of the sky, much more than she could finish.",
      "She tried to hide the leftovers, but the sky saw her. The sky became very angry and began to rise higher and higher.",
      "The people begged the sky to stay, but it was too late. The sky moved far out of reach, and from that day on, humans had to work the land and grow their own food."
    ],
    moral: 'Greed leads to loss, and we must respect the gifts of nature.',
    image: 'https://picsum.photos/seed/sky/800/600'
  },
  {
    id: 'spider-and-honey',
    title: 'Anansi and the Honey Pot',
    origin: 'West African / Igbo influence',
    summary: 'The trickster spider learns a sticky lesson about stealing.',
    content: [
      "Anansi the spider was walking through the forest when he found a pot of golden, sweet honey hidden in a hollow tree.",
      "He knew it belonged to the bees, but he couldn't resist. He dipped his finger in and tasted it. 'Mmm, so sweet!' he whispered.",
      "Suddenly, he heard the bees returning. In his hurry to hide, he accidentally knocked the pot over, and honey spilled all over his legs.",
      "He tried to run, but the sticky honey made him move slowly. The bees saw him and began to chase him!",
      "Anansi dived into a thicket of tall grass. The honey made the grass stick to him, making him look like a strange, fuzzy monster.",
      "The bees were so confused by the 'grass monster' that they flew away. Anansi escaped, but he had to spend three days washing the sticky honey and grass off his body."
    ],
    moral: 'Stolen sweets often bring sticky trouble.',
    image: 'https://picsum.photos/seed/spider/800/600'
  }
];
