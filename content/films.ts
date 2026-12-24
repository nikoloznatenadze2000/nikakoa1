import { MORE_FILMS } from "./films-more";
import type { Choice } from "./types";
import type { Cefr } from "../src/generated/prisma/enums";

export interface FilmContent {
  slug: string;
  cefr: Cefr;
  en: string;
  ka: string;
  film: string;
  about: string;
  credit: string;
  source: string;
  /** [start, end, English, Georgian], seconds from the start of the clip. */
  lines: [number, number, string, string][];
  questions: Choice[];
}

/**
 * Both films are published by the Blender Foundation under Creative Commons Attribution 3.0,
 * which allows cutting and sharing them as long as the author is named.
 */
const SINTEL = { film: "Sintel, 2010", credit: "© Blender Foundation, durian.blender.org. ლიცენზია: CC BY 3.0. სცენა ამოჭრილია ფილმიდან.", source: "https://durian.blender.org" };
const TEARS = { film: "Tears of Steel, 2012", credit: "© Blender Foundation, mango.blender.org. ლიცენზია: CC BY 3.0. სცენა ამოჭრილია ფილმიდან.", source: "https://mango.blender.org" };

export const FILMS: FilmContent[] = [
  {
    ...SINTEL, slug: "good-night-scales", cefr: "A1", en: "Good night, Scales", ka: "ღამე მშვიდობისა, სკეილს",
    about: "სინტელმა ქუჩაში დაჭრილი პატარა დრაკონი იპოვა და უვლის. დრაკონს სახელად სკეილსი დაარქვა.",
    lines: [
      [2.25, 5.5, "We're almost done. Shhh...", "თითქმის მოვრჩით. ჩშშ..."],
      [5.75, 8.5, "Hey, sit still.", "ეი, წყნარად იჯექი."],
      [23.25, 27.25, "Good night, Scales.", "ღამე მშვიდობისა, სკეილს."],
    ],
    questions: [
      ["რას ნიშნავს: Sit still?", "წყნარად იჯექი", "ადექი", "მოდი აქ", "sit ნიშნავს ჯდომას, still კი გაუნძრევლად."],
      ["We're almost ___.", "done", "night", "still", "We're almost done: თითქმის მოვრჩით."],
      ["რას ეუბნება სინტელი დრაკონს ძილის წინ?", "Good night", "Good morning", "Good evening", "Good night ძილის წინ ითქმის. Good evening საღამოს მისალმებაა."],
    ],
  },
  {
    ...TEARS, slug: "are-you-ready", cefr: "A1", en: "Are you ready?", ka: "მზად ხარ?",
    about: "გუნდი გადამწყვეტი ექსპერიმენტისთვის ემზადება. დრო ცოტაა.",
    lines: [
      [1, 2, "Are you ready?", "მზად ხარ?"],
      [3, 5, "Of course you're ready, you're a rockstar.", "რა თქმა უნდა მზად ხარ, შენ როკვარსკვლავი ხარ."],
      [7, 8, "How's it looking, Barley?", "როგორ მიდის საქმე, ბარლი?"],
      [9, 11, "We should have about ten minutes...", "წესით დაახლოებით ათი წუთი გვაქვს..."],
      [11.5, 13, "Well that's perfect.", "ძალიან კარგი."],
      [13.5, 16.5, "We're on in one! All systems go! Yeah you, go!", "ერთ წუთში ვიწყებთ! ყველა სისტემა მზადაა! ჰო, შენ, მიდი!"],
    ],
    questions: [
      ["___ you ready?", "Are", "Is", "Do", "you-სთან to be ზმნის ფორმა არის are."],
      ["How much time do they have?", "about ten minutes", "one hour", "two minutes", "We should have about ten minutes."],
      ["რას ნიშნავს: Of course?", "რა თქმა უნდა", "შეიძლება", "არა", "Of course თანხმობას ან დარწმუნებულობას გამოხატავს."],
    ],
  },
  {
    ...TEARS, slug: "remind-her", cefr: "A2", en: "Remind her what love is", ka: "შეახსენე, რა არის სიყვარული",
    about: "ხანდაზმულ თომს უხსნიან, როგორ დაელაპარაკოს რობოტს, რომელსაც ოდესღაც სელია ერქვა.",
    lines: [
      [1, 2, "That's nice.", "კარგია."],
      [2.5, 3.7, "Nothing to worry about.", "სანერვიულო არაფერია."],
      [4, 5, "Thom.", "თომ."],
      [9, 11, "There she is.", "აი, ისიც."],
      [11.5, 12.5, "Now.", "ახლა."],
      [13, 14, "You love her.", "შენ ის გიყვარს."],
      [15, 16.5, "She is your passion!", "ის შენი გატაცებაა!"],
      [18, 19, "Be tender to her.", "ნაზად მოექეცი."],
      [19.5, 22.5, "Be honest! Eh- be tender.", "გულწრფელი იყავი! ეე... ნაზი იყავი."],
      [23, 26, "Remind her what love is.", "შეახსენე, რა არის სიყვარული."],
    ],
    questions: [
      ["___ honest!", "Be", "Are", "Do", "ბრძანებითში to be ყოველთვის be-ა: Be honest!"],
      ["რას ნიშნავს: Nothing to worry about?", "სანერვიულო არაფერია", "არაფერი მესმის", "არაფერი მინდა", "worry about ნიშნავს რამეზე ნერვიულობას."],
      ["Remind her what love ___.", "is", "it is", "does", "ირიბ კითხვაში სიტყვების წყობა ჩვეულებრივია: what love is."],
    ],
  },
  {
    ...SINTEL, slug: "stranger-by-the-fire", cefr: "A2", en: "The stranger by the fire", ka: "უცნობი ცეცხლთან",
    about: "შამანმა სინტელი გადაარჩინა და ეკითხება, რამ მოიყვანა ამ მიწაზე.",
    lines: [
      [2.25, 4.2, "This blade has a dark past.", "ამ მახვილს ბნელი წარსული აქვს."],
      [6.8, 10.8, "It has shed much innocent blood.", "მას ბევრი უდანაშაულო სისხლი დაუღვრია."],
      [13, 16.45, "You're a fool for traveling alone, so completely unprepared.", "სულელი ხარ, რომ მარტო მოგზაურობ, ასე სრულიად მოუმზადებელი."],
      [16.75, 19.8, "You're lucky your blood's still flowing.", "გაგიმართლა, რომ ჯერ კიდევ ცოცხალი ხარ."],
      [20.25, 21.3, "Thank you.", "გმადლობ."],
      [22.5, 24, "So...", "მაშ..."],
      [24.4, 28.8, "What brings you to the land of the gatekeepers?", "რამ მოგიყვანა კარიბჭის მცველთა მიწაზე?"],
      [30, 32.5, "I'm searching for someone.", "ვიღაცას ვეძებ."],
      [33, 37.2, "Someone very dear? A kindred spirit?", "ძალიან ძვირფასს? სულიერად ახლობელს?"],
      [38.4, 40, "A dragon.", "დრაკონს."],
      [43.85, 46.75, "A dangerous quest for a lone hunter.", "საშიში ძიებაა მარტოხელა მონადირისთვის."],
      [47.95, 50.87, "I've been alone for as long as I can remember.", "რაც თავი მახსოვს, სულ მარტო ვარ."],
    ],
    questions: [
      ["Who is she searching for?", "a dragon", "a hunter", "her brother", "I'm searching for someone... A dragon."],
      ["I'm searching ___ someone.", "for", "to", "at", "search for ნიშნავს რამის ან ვიღაცის ძებნას."],
      ["რას ნიშნავს: What brings you here?", "რამ მოგიყვანა აქ?", "რა მოიტანე?", "ვინ მოვიდა?", "ასე ეკითხებიან, რატომ მოვიდა ადამიანი."],
      ["I've been alone for as long as I can ___.", "remember", "remembering", "remembered", "can-ის შემდეგ ზმნა საწყის ფორმაშია."],
    ],
  },
  {
    ...TEARS, slug: "you-broke-my-heart", cefr: "A2", en: "You broke my heart", ka: "გული გამიტეხე",
    about: "წლების შემდეგ თომი სელიას ხვდება და ბოდიშის მოხდას ცდილობს.",
    lines: [
      [2.5, 4.5, "You broke my heart.", "გული გამიტეხე."],
      [5.5, 6.4, "I know.", "ვიცი."],
      [6.5, 8.5, "You forgot me on earth.", "დედამიწაზე დაგავიწყდი."],
      [8.54, 9.5, "I know.", "ვიცი."],
      [10, 12.5, "I should just crush you.", "ახლავე უნდა გაგჭყლიტო."],
      [15.5, 16.5, "I'm-", "მე..."],
      [26.5, 27.5, "I'm sorry.", "ბოდიში."],
    ],
    questions: [
      ["You ___ my heart.", "broke", "break", "broken", "წარსული დრო: break, broke."],
      ["You ___ me on earth.", "forgot", "forget", "forgotten", "წარსული დრო: forget, forgot."],
      ["რას ამბობს თომი ბოლოს?", "I'm sorry", "Thank you", "Goodbye", "I'm sorry ბოდიშის მოხდაა."],
    ],
  },
  {
    ...SINTEL, slug: "dragon-lands", cefr: "B1", en: "Closer than you know", ka: "უფრო ახლოს, ვიდრე გგონია",
    about: "სინტელს იმედი აღარ აქვს, მაგრამ შამანი სხვანაირად ფიქრობს.",
    lines: [
      [4.85, 6.5, "I have failed.", "ვერ შევძელი."],
      [11.8, 15.5, "You've only failed to see...", "მხოლოდ დანახვა ვერ შეძელი..."],
      [16.8, 19.5, "These are dragon lands, Sintel.", "ეს დრაკონების მიწაა, სინტელ."],
      [19.85, 23, "You are closer than you know.", "უფრო ახლოს ხარ, ვიდრე გგონია."],
    ],
    questions: [
      ["I ___ failed.", "have", "am", "has", "Present Perfect: I have failed."],
      ["You are closer ___ you know.", "than", "then", "that", "შედარებისას: closer than."],
      ["რას გულისხმობს შამანი?", "დრაკონი სადღაც ახლოსაა", "სინტელი უნდა დაბრუნდეს", "დრაკონები აღარ არსებობენ", "You are closer than you know."],
    ],
  },
  {
    ...TEARS, slug: "on-the-bridge", cefr: "B1", en: "The argument on the bridge", ka: "კამათი ხიდზე",
    about: "თომი და სელია ხიდზე კამათობენ. სელიას რობოტის ხელი აქვს, თომს კი კოსმოსი იზიდავს.",
    lines: [
      [1, 2.5, "You're a jerk, Thom.", "საზიზღარი ხარ, თომ."],
      [3, 4.96, "Look Celia, we have to follow our passions;", "მისმინე, სელია, საკუთარ გატაცებებს უნდა მივყვეთ;"],
      [5, 8.5, "...you have your robotics, and I just want to be awesome in space.", "...შენ შენი რობოტიკა გაქვს, მე კი უბრალოდ მინდა, კოსმოსში მაგარი ვიყო."],
      [8.8, 12, "Why don't you just admit that you're freaked out by my robot hand?", "რატომ არ აღიარებ, რომ ჩემი რობოტის ხელი გაშინებს?"],
      [12.5, 14, "I'm not freaked out by- it's...", "არ მაშინებს... ეს..."],
      [15, 15.96, "...alright! Fine!", "...კარგი! ჰო!"],
      [16, 19, "I'm freaked out! I have nightmares that I'm being chased...", "მაშინებს! კოშმარები მესიზმრება, თითქოს მომდევენ..."],
      [19.04, 20, "...by these giant robotic claws of death...", "...სიკვდილის გიგანტური რობოტული კლანჭები..."],
      [21, 23, "Whatever, Thom. We're done.", "როგორც გინდა, თომ. ჩვენ შორის ყველაფერი დამთავრდა."],
    ],
    questions: [
      ["What does Thom want?", "to be awesome in space", "to build robots", "to stay with Celia", "I just want to be awesome in space."],
      ["What is Thom afraid of?", "Celia's robot hand", "going to space", "the bridge", "I'm freaked out! ლაპარაკია რობოტის ხელზე."],
      ["რას ნიშნავს აქ: We're done?", "ყველაფერი დამთავრდა ჩვენ შორის", "საქმე გავაკეთეთ", "ვივახშმეთ", "წყვილის კამათში We're done დაშორებას ნიშნავს."],
      ["Why ___ you just admit it?", "don't", "not", "aren't", "Why don't you + ზმნა: რატომ არ..."],
    ],
  },
  ...MORE_FILMS,
];
