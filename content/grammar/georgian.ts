import type { GrammarContent } from "../types";

/** What Georgian speakers get wrong because Georgian works differently. */
export const GEORGIAN_TOPICS: GrammarContent[] = [
  {
    slug: "georgian-mistakes", en: "Common mistakes of Georgian speakers", ka: "ქართველების ხშირი შეცდომები", cefr: "A2",
    summary: "არტიკლები, წინდებულები, he და she: სად გვატყუებს ქართული.",
    explanation: `ამ შეცდომებს ერთი მიზეზი აქვს: ინგლისურად ვლაპარაკობთ, მაგრამ ქართულად ვფიქრობთ. ქართულში ეს განსხვავებები უბრალოდ არ არსებობს.

### 1. არტიკლი: ქართულში არ არის, ინგლისურში აუცილებელია

*ექიმი ვარ* არის *I am **a** doctor*. ერთი თვლადი საგანი მარტო თითქმის არასდროს დგას:

- **a / an**: ერთი რომელიმე, პირველად ნახსენები (*I bought a phone*)
- **the**: ის, რომელიც ორივემ ვიცით (*The phone is new*)
- **არაფერი**: ზოგადად ყველა (*I like dogs*)

### 2. წინდებული: „-ში“ და „-ზე“ სიტყვასიტყვით არ ითარგმნება

| ქართულად | ინგლისურად |
|---|---|
| ორშაბათ**ს** | **on** Monday |
| მაის**ში** | **in** May |
| შვიდ საათ**ზე** | **at** seven o'clock |
| სამსახურ**ში** ვარ | I'm **at** work |
| მუსიკა**ს** ვუსმენ | I listen **to** music |
| მეგობარ**ს** ველოდები | I'm waiting **for** a friend |
| ინგლისურ**ად** | **in** English |

ზოგჯერ პირიქით, ქართულში არის და ინგლისურში არა: *სახლში მივდივარ* არის *I'm going home*, *to*-ს გარეშე.

### 3. he, she, it: ქართულში ერთი „ის“

„ის“ შეიძლება იყოს კაციც, ქალიც და ნივთიც. ინგლისურში უნდა აირჩიო, და არა მარტო ერთხელ: *My **sister** lost **her** bag. **She** is sad.* ნივთი და იდეა არის **it**.

### 4. ქვემდებარე არ იკარგება

*ცივა* ერთი სიტყვაა, ინგლისურად კი *It is cold*. *მიყვარს* არის **I** love **it**.

### 5. ორი უარყოფა

*არავინ არ მოვიდა* არის *Nobody came*. ინგლისურში ერთი უარყოფა საკმარისია.`,
    examples: [["My mother is a teacher.", "დედაჩემი მასწავლებელია."], ["I'm waiting for the bus.", "ავტობუსს ველოდები."], ["My brother says he is tired.", "ჩემი ძმა ამბობს, რომ დაიღალა."], ["It is hot today.", "დღეს ცხელა."], ["I don't know anybody here.", "აქ არავის არ ვიცნობ."]],
    mistakes: [["I am student.", "I am a student.", "პროფესიასა და საქმიანობას a ან an სჭირდება."], ["I listen music every day.", "I listen to music every day.", "listen-ს ყოველთვის to მოსდევს."], ["My sister is here. He is waiting.", "My sister is here. She is waiting.", "და ქალია, ამიტომ she."], ["Is cold today.", "It is cold today.", "ინგლისურ წინადადებას ქვემდებარე სჭირდება."], ["Nobody didn't call me.", "Nobody called me.", "nobody უკვე უარყოფაა."]],
    practice: [
      ["choose", "My father is ___ engineer.", "an", "the", "no article", "პროფესია და ხმოვნით დაწყებული სიტყვა: an engineer."],
      ["choose", "I bought a book. ___ book is very interesting.", "The", "A", "No article", "წიგნი უკვე ვახსენეთ, ორივემ ვიცით, რომელია."],
      ["fill", "I was born ___ May.", ["in"], "მაისში დავიბადე.", "თვესთან იხმარება in."],
      ["fill", "Are you waiting ___ me?", ["for"], "მე მელოდები?", "wait-ს for მოსდევს."],
      ["choose", "Nino has a new car. ___ is red.", "It", "She", "He", "მანქანა ნივთია, ამიტომ it."],
      ["choose", "Giorgi forgot ___ keys at home.", "his", "her", "its", "გიორგი კაცია: his keys."],
      ["fix", "I am going to home.", "I am going home.", "home-ის წინ to არ იხმარება."],
      ["fix", "Is raining.", "It is raining.", "ქვემდებარე it აუცილებელია.", ["It's raining."]],
      ["fix", "I don't know nothing.", "I don't know anything.", "ერთი უარყოფა საკმარისია.", ["I know nothing."]],
    ],
    test: [
      ["She works as ___ nurse.", "a", "the", "no article", "ერთი რომელიმე ექთანი: a nurse."],
      ["I like ___. They are clever.", "dogs", "the dog", "a dog", "ზოგადად ყველა ძაღლი: მრავლობითი, არტიკლის გარეშე."],
      ["The meeting is ___ Monday.", "on", "in", "at", "კვირის დღესთან იხმარება on."],
      ["How do you say it ___ English?", "in", "on", "with", "ენასთან იხმარება in."],
      ["My grandmother is 80, but ___ still works.", "she", "he", "it", "ბებია ქალია: she."],
      ["___ is late. Let's go home.", "It", "He", "This", "დროსა და ამინდზე ქვემდებარეა it."],
      ["Nobody ___ the answer.", "knows", "doesn't know", "don't know", "nobody უკვე უარყოფაა."],
      ["She listens ___ the radio in the morning.", "to", "for", "at", "listen-ს to მოსდევს."],
    ],
  },
];
