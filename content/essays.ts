/** Essay topics in the style of the national exam: an opinion with reasons, 120-170 words. All topics and samples are original. */
export interface Essay {
  slug: string;
  titleKa: string;
  topic: string;
  topicKa: string;
  min: number;
  max: number;
  sample: string;
}

const essay = (slug: string, titleKa: string, topic: string, topicKa: string, paragraphs: string[]): Essay => ({ slug, titleKa, topic, topicKa, min: 120, max: 170, sample: paragraphs.join("\n\n") });

export const ESSAYS: Essay[] = [
  essay("part-time-job", "სტუდენტი და სამსახური", "Some people think that students should have a part-time job while they study. Do you agree or disagree? Give reasons and examples.", "ზოგი ფიქრობს, რომ სტუდენტი სწავლასთან ერთად ნახევარ განაკვეთზე უნდა მუშაობდეს. ეთანხმები თუ არა?", [
    "Many students work for a few hours a week while they study. In my opinion, a part-time job is a good idea, but only if it does not take too much time.",
    "First of all, work teaches us things that we cannot learn from books. For example, my cousin works in a café on Saturdays. She has learned to talk to different people and to stay calm when somebody is rude. Secondly, students who earn their own money usually spend it more carefully, because they know how hard it was to get.",
    "On the other hand, a job can become a problem. If students work every evening, they are tired in class and their marks get worse. Some of them even give up sport and friends.",
    "To sum up, I believe that a part-time job helps young people to become independent. However, studying should come first, so eight or ten hours a week is enough.",
  ]),
  essay("phones-at-school", "ტელეფონი სკოლაში", "Some schools do not allow students to use mobile phones during the school day. Is this a good rule? Give reasons and examples.", "ზოგ სკოლაში მოსწავლეებს დღის განმავლობაში ტელეფონის გამოყენება ეკრძალებათ. კარგი წესია?", [
    "Almost every student has a mobile phone today, and many of them look at it even during lessons. In my view, schools are right to limit phones, but they should not ban them completely.",
    "The main reason for the rule is attention. When a phone makes a sound, a student stops listening, and it takes several minutes to return to the task. Moreover, without phones students talk to each other more. In my school we leave our phones in a box in the morning, and the breaks have become much louder and more fun.",
    "However, a phone can also be a useful tool. For example, we can look up a new word or watch a short experiment in a chemistry lesson. It is also important to be able to call our parents if something happens.",
    "In conclusion, I think phones should stay in our bags most of the time. Teachers should decide when we need them for work.",
  ]),
  essay("city-or-village", "ქალაქი თუ სოფელი", "Is it better for young people to live in a big city or in a village? Give your opinion with reasons and examples.", "ახალგაზრდისთვის სად სჯობს ცხოვრება, დიდ ქალაქში თუ სოფელში?", [
    "Many young people leave their villages and move to big cities. I understand why they do it, and I believe that a city is a better place for the first years of adult life.",
    "The most important reason is choice. In a city there are universities, different jobs, theatres and sports clubs. For example, my brother wanted to study design, and there was no such course near our village. He also met people from other countries, which helped him to improve his English.",
    "Of course, life in a village has its advantages. The air is clean, food is fresh and neighbours help each other. Flats in the city are expensive, and people often spend two hours a day in traffic.",
    "All in all, I think young people should try living in a city, because it gives them more opportunities. Later they can always return to their village with new knowledge and ideas.",
  ]),
  essay("social-media", "სოციალური ქსელები", "Do social networks bring people closer together or make them lonelier? Give reasons and examples.", "სოციალური ქსელები ადამიანებს აახლოებს თუ უფრო მარტოსულს ხდის?", [
    "People spend more and more time on social networks. Some say that these websites connect us, while others think that they make us lonely. In my opinion, the answer depends on how we use them.",
    "On the one hand, social networks help us to keep in touch. My aunt lives in Italy, and thanks to video calls and photos she knows everything about our family. It is also easier to find people who share our hobbies.",
    "On the other hand, online friends cannot replace real ones. I have seen groups of teenagers who sit together in a café and look at their screens in silence. Besides, when we see only the happy moments of other people, we may feel that our own life is boring.",
    "To sum up, social networks are helpful if they lead to real conversations. If they take the place of meeting friends, they make us lonelier.",
  ]),
  essay("tourism", "ტურიზმი", "More and more tourists visit Georgia every year. What are the advantages and disadvantages of this? Give examples.", "საქართველოს სულ უფრო მეტი ტურისტი სტუმრობს. რა დადებითი და უარყოფითი მხარე აქვს ამას?", [
    "Georgia has beautiful mountains, old churches and famous food, so it is not surprising that many tourists come here. Tourism brings our country a lot of good, but it also creates some problems.",
    "The biggest advantage is work. Tourists need hotels, guides, drivers and restaurants. In mountain villages, for example, families can rent rooms to visitors and do not have to move to the city. Tourists also learn about our culture and tell their friends about it.",
    "However, there are disadvantages too. In summer popular places become crowded and noisy, and some visitors leave rubbish in nature. Prices often go up as well, which is difficult for local people.",
    "In conclusion, I believe that the advantages are greater than the disadvantages. But we must protect our nature and old towns, because these are the reasons why tourists want to come.",
  ]),
  essay("books-or-films", "წიგნი თუ ფილმი", "Some people say that watching a film is better than reading a book. Do you agree or disagree? Give reasons and examples.", "ზოგი ამბობს, რომ ფილმის ყურება წიგნის კითხვას სჯობს. ეთანხმები თუ არა?", [
    "Many famous books have been made into films, and people often argue about which is better. I like both, but I do not agree that films are better than books.",
    "Firstly, a book lets us use our imagination. When I read a story, I decide what the heroes look like and how their voices sound. In a film somebody else has already decided it for me. Secondly, a book has more details. A film lasts about two hours, so many scenes and thoughts are left out.",
    "It is true that films have some advantages. Good music and actors can make a story very powerful, and watching a film with friends is fun. For busy people it is also much quicker.",
    "To conclude, I think that films are great entertainment, but books give us more. The best idea is to read the book first and to watch the film afterwards.",
  ]),
];

export const findEssay = (slug: string) => ESSAYS.find((e) => e.slug === slug);

/** The four paragraphs of an opinion essay, with openings that fit each. */
export const ESSAY_PLAN = [
  { titleKa: "შესავალი", hintKa: "თემა ერთი წინადადებით და შენი აზრი", phrases: ["In my opinion, …", "I believe that …"] },
  { titleKa: "მთავარი მიზეზი", hintKa: "მიზეზი და მაგალითი", phrases: ["First of all, …", "For example, …"] },
  { titleKa: "მეორე მხარე", hintKa: "კიდევ ერთი მიზეზი ან საპირისპირო აზრი", phrases: ["On the other hand, …", "However, …"] },
  { titleKa: "დასკვნა", hintKa: "შენი აზრი სხვა სიტყვებით, ახალი არგუმენტის გარეშე", phrases: ["To sum up, …", "In conclusion, …"] },
];

/** What the learner checks themselves; length and paragraphs are counted for them. */
export const ESSAY_CHECKS = [
  "პირველივე აბზაცში ჩანს, რას ვფიქრობ",
  "თითო მიზეზს ახსნა ან მაგალითი ახლავს",
  "აზრები დაკავშირებულია: however, for example, because",
  "he, she, it-თან ზმნას -s აქვს: she works",
  "არტიკლები გადავამოწმე: a, an, the",
  "ერთი და იგივე სიტყვა ბევრჯერ არ მეორდება",
  "დიდი ასოები და წერტილები ადგილზეა",
];
